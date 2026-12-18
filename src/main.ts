import 'maplibre-gl/dist/maplibre-gl.css';
import '@fontsource/caveat/latin-400.css';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/im-fell-english/latin-400-italic.css';
import './style.css';

import { Map as MLMap, Marker, setWorkerUrl, type GeoJSONSource } from 'maplibre-gl';
// MapLibre finds its worker next to its own file, which bundlers move; point it at the copy Vite ships.
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { registerSW } from 'virtual:pwa-register';
import { circlePolygon, distanceM, type LatLng } from './geo';
import { habitatAt } from './habitat';
import { addPatternImage, journalStyle } from './mapStyle';
import { hash32 } from './rng';
import { load, persist, recordObservation } from './save';
import { pickSpecies, spawnSitesNear, type SpawnSite } from './spawns';
import { HABITAT_LABEL, SPECIES, type Habitat, type Species } from './species';
import { TIME_LABEL, timeOfDay } from './time';
import { ICON, habitatIcon, timeIcon } from './ui/icons';
import { lookImage, openJournal, tintClass } from './ui/journal';
import { openObservation } from './ui/observe';
import { setSoundPrefs } from './ui/sound';
import { openWalk } from './ui/walk';
import { noteFind, noteMove } from './walks';
import { showPendingToast, toast } from './ui/toast';

setWorkerUrl(maplibreWorkerUrl);
registerSW({ immediate: true });

/** How close you need to be to observe something, in metres. It's a fixed
 *  size, a little more than typical phone GPS error, so the ring around you
 *  doesn't grow and shrink as the GPS signal changes. */
const REACH_M = 30;
/** How far around you critters are shown. */
const SIGHT_M = 300;
/** Where Wander mode starts if we've never had a position: a park with a pond. */
const DEFAULT_POS: LatLng = { lat: 42.3541, lng: -71.0702 };

type Live = {
  site: SpawnSite;
  species: Species;
  habitat: Habitat;
  marker: Marker;
  /** The visible critter. MapLibre moves its parent; we only animate this. */
  el: HTMLButtonElement;
};

const params = new URLSearchParams(location.search);
const save = load();
const state = {
  pos: null as LatLng | null,
  accuracy: 0,
  follow: true,
  wander: params.has('wander') || !!save.wander,
  watchId: null as number | null,
  live: new Map<string, Live>(),
  habitats: new Map<string, Habitat>(),
  here: null as Habitat | null,
  busy: false,
};

// ---------------------------------------------------------------------------
// Page furniture

document.body.innerHTML = `
  <div id="map"></div>
  <div id="tint" aria-hidden="true"></div>
  <div id="paper" aria-hidden="true"></div>
  <div id="hud">
    <div id="where" class="tag hand" aria-live="polite">Finding your place…</div>
    <div id="banner" class="tag" hidden></div>
  </div>
  <button id="locate" class="round-btn" type="button" aria-label="Centre on me" hidden>${ICON.locate}</button>
  <button id="journal-btn" type="button" aria-label="Open field journal">
    ${ICON.book}<span class="count"></span>
  </button>
  <button id="walk-btn" type="button" aria-label="Our walk: hunt and finds">
    ${ICON.boots}<span class="dots" aria-hidden="true"></span>
  </button>`;

const whereEl = document.getElementById('where')!;
const bannerEl = document.getElementById('banner')!;
const locateBtn = document.getElementById('locate') as HTMLButtonElement;
const journalBtn = document.getElementById('journal-btn') as HTMLButtonElement;
const walkBtn = document.getElementById('walk-btn') as HTMLButtonElement;

function updateCount() {
  const n = SPECIES.filter((s) => save.entries[s.id]).length;
  journalBtn.querySelector('.count')!.textContent = `${n}/${SPECIES.length}`;
  // the hunt's progress, as three little dots on the walk button
  const found = save.hunt?.found ?? [false, false, false];
  walkBtn.querySelector('.dots')!.innerHTML = found.map((f) => `<i class="${f ? 'on' : ''}"></i>`).join('');
}
updateCount();
setSoundPrefs({ sound: save.settings?.sound !== false, voice: save.settings?.voice !== false });

// ---------------------------------------------------------------------------
// Map

const start: LatLng = save.lastPos ? { lat: save.lastPos[0], lng: save.lastPos[1] } : DEFAULT_POS;
const map = new MLMap({
  container: 'map',
  style: journalStyle(),
  center: [start.lng, start.lat],
  zoom: 17,
  minZoom: 15,
  maxZoom: 19.5,
  dragRotate: false,
  pitchWithRotate: false,
  touchPitch: false,
  attributionControl: { compact: true },
});
map.touchZoomRotate.disableRotation();
map.keyboard.disableRotation();
map.setMissingStyleImageResolver((id) => addPatternImage(map, id));

// Marker roots are positioned by MapLibre (absolute + transform), so all our
// styling and animation lives on an inner element.
const playerEl = document.createElement('div');
playerEl.innerHTML = '<div class="player"><span class="pulse"></span><span class="dot"></span></div>';
const player = new Marker({ element: playerEl });

map.on('load', () => {
  map.addSource('reach', { type: 'geojson', data: emptyFC() });
  map.addLayer({ id: 'reach-fill', type: 'fill', source: 'reach', paint: { 'fill-color': '#7a5c3a', 'fill-opacity': 0.06 } });
  map.addLayer({
    id: 'reach-line', type: 'line', source: 'reach',
    paint: { 'line-color': '#7a5c3a', 'line-width': 1.6, 'line-dasharray': [2, 2], 'line-opacity': 0.7 },
  });
  if (state.pos) drawReach();
  // start with the map credits folded into their (i) button
  document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  refresh();
});
map.on('idle', refresh);
map.on('dragstart', () => {
  state.follow = false;
  locateBtn.hidden = false;
});
map.on('click', (e) => {
  if (state.wander) setPosition({ lat: e.lngLat.lat, lng: e.lngLat.lng }, 5);
});
locateBtn.addEventListener('click', () => {
  state.follow = true;
  locateBtn.hidden = true;
  if (state.pos) map.easeTo({ center: [state.pos.lng, state.pos.lat], zoom: Math.max(map.getZoom(), 16.5) });
});

function emptyFC() {
  return { type: 'FeatureCollection' as const, features: [] };
}

function drawReach() {
  const src = map.getSource('reach') as GeoJSONSource | undefined;
  if (!src || !state.pos) return;
  src.setData({
    type: 'Feature',
    properties: {},
    // the ring shows exactly how far you can reach
    geometry: { type: 'Polygon', coordinates: [circlePolygon(state.pos, REACH_M)] },
  });
}

// ---------------------------------------------------------------------------
// Position: GPS, or Wander mode (tap to move)

let firstFix = true;
let lastSaved = 0;

function setPosition(p: LatLng, accuracy: number) {
  state.pos = p;
  state.accuracy = accuracy;
  player.setLngLat([p.lng, p.lat]);
  if (!player.getElement().isConnected) player.addTo(map);
  drawReach();
  if (firstFix) {
    firstFix = false;
    map.jumpTo({ center: [p.lng, p.lat], zoom: 17 });
  } else if (state.follow) {
    map.easeTo({ center: [p.lng, p.lat], duration: 600 });
  }
  if (!state.wander) noteMove(save, p, accuracy, Date.now());
  if (Date.now() - lastSaved > 15000) {
    lastSaved = Date.now();
    save.lastPos = [Math.round(p.lat * 1e4) / 1e4, Math.round(p.lng * 1e4) / 1e4];
    persist(save);
  }
  refresh();
}

function startGps() {
  if (!('geolocation' in navigator)) {
    toast("This browser can't share your location, so Wander mode is on.");
    setWander(true);
    return;
  }
  whereEl.textContent = 'Finding your place…';
  state.watchId = navigator.geolocation.watchPosition(
    (pos) => {
      if (state.wander) return;
      setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }, pos.coords.accuracy);
    },
    (err) => {
      if (state.wander) return;
      if (err.code === err.PERMISSION_DENIED) {
        toast('Location is off for this app. Turn it on in your phone settings, or use Wander mode from the journal.', 6000);
        whereEl.textContent = 'Location is off';
      } else {
        whereEl.textContent = 'Looking for a GPS signal…';
      }
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 },
  );
}

function stopGps() {
  if (state.watchId !== null) navigator.geolocation.clearWatch(state.watchId);
  state.watchId = null;
}

function setWander(on: boolean) {
  state.wander = on;
  save.wander = on;
  persist(save);
  bannerEl.hidden = !on;
  if (on) {
    bannerEl.innerHTML = 'Wander mode: tap the map to walk there.';
    stopGps();
    const c = map.getCenter();
    setPosition(state.pos ?? { lat: c.lat, lng: c.lng }, 5);
  } else {
    firstFix = true;
    state.follow = true;
    startGps();
  }
}

// ---------------------------------------------------------------------------
// Critters on the map

function refresh() {
  if (!state.pos || !map.isStyleLoaded()) return;
  const now = Date.now();
  const pos = state.pos;

  // where am I?
  const here = habitatAt(map, pos) ?? state.here;
  state.here = here;
  const tod = timeOfDay(now, pos);
  document.body.dataset.tod = tod;
  whereEl.innerHTML = here
    ? `${habitatIcon(here, 18)} ${HABITAT_LABEL[here]} <span class="sep">·</span> ${timeIcon(tod, 18)} ${TIME_LABEL[tod]}`
    : `${timeIcon(tod, 18)} ${TIME_LABEL[tod]}`;

  const keep = new Set<string>();
  const tilesReady = map.areTilesLoaded();
  for (const site of spawnSitesNear(pos, SIGHT_M, now)) {
    if (save.seen[site.id] || site.expiresAt <= now) continue;
    let live = state.live.get(site.id);
    if (!live) {
      let habitat = state.habitats.get(site.id);
      if (!habitat && tilesReady) {
        habitat = habitatAt(map, site) ?? undefined;
        if (habitat) state.habitats.set(site.id, habitat);
      }
      if (!habitat) continue; // off-screen or not loaded yet: try again later
      const species = pickSpecies(site.rolls, habitat, timeOfDay(site.startsAt, site));
      if (!species) continue;
      live = addCritter(site, species, habitat);
    }
    keep.add(site.id);
    const near = distanceM(pos, site) <= REACH_M;
    live.el.classList.toggle('near', near);
    live.marker.getElement().classList.toggle('in-reach', near);
  }
  for (const [id, live] of state.live) {
    if (!keep.has(id)) removeCritter(id, live);
  }
}

/** Critters on the map look the way they do in your journal: a silhouette
 *  until found, then your sketch, and in colour once you've painted it.
 *  Colour variants sparkle, and show their colours once you know the species. */
function setCritterLook(live: Live) {
  const { el, species, site } = live;
  const count = save.entries[species.id]?.count ?? 0;
  el.classList.toggle('unknown', count === 0);
  const what = count ? species.name : 'An unknown creature';
  el.setAttribute('aria-label', site.variant ? `${what}, in unusual colours` : what);
  const img = el.querySelector('img')!;
  img.src = lookImage(species, count, site.variant);
  img.className = tintClass(species, site.variant && count > 0);
}

function refreshCritterLooks(speciesId?: string) {
  for (const live of state.live.values()) {
    if (!speciesId || live.species.id === speciesId) setCritterLook(live);
  }
}

function addCritter(site: SpawnSite, species: Species, habitat: Habitat): Live {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `critter r-${species.rarity}${site.variant ? ' variant' : ''}`;
  el.style.setProperty('--bob', `${(hash32(site.id) % 1000) / 1000}s`);
  el.innerHTML = `<img alt="">${site.variant ? '<span class="glint" aria-hidden="true"></span>' : ''}<span class="shadow"></span>`;
  const root = document.createElement('div');
  root.className = 'critter-marker';
  root.appendChild(el);
  const marker = new Marker({ element: root, anchor: 'bottom' }).setLngLat([site.lng, site.lat]).addTo(map);
  const live: Live = { site, species, habitat, marker, el };
  setCritterLook(live);
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    tapCritter(live);
  });
  state.live.set(site.id, live);
  return live;
}

function removeCritter(id: string, live: Live) {
  state.live.delete(id);
  live.el.classList.add('leaving');
  setTimeout(() => live.marker.remove(), 400);
}

function tapCritter(live: Live) {
  if (state.busy || !state.pos) return;
  const d = distanceM(state.pos, live.site);
  if (d > REACH_M) {
    const known = save.entries[live.species.id];
    toast(`${known ? `A ${live.species.name}` : 'Something'}, about ${Math.round(d)} m away. Walk a little closer.`);
    return;
  }
  state.busy = true;
  const count = save.entries[live.species.id]?.count ?? 0;
  openObservation({
    species: live.species,
    habitat: live.habitat,
    count,
    seed: hash32(live.site.id),
    variant: live.site.variant,
    record: (how) => {
      const result = recordObservation(save, live.species, live.site.id, [live.site.lat, live.site.lng], how);
      noteFind(save, { id: live.species.id, at: Date.now(), isNew: result.isNew || undefined, variant: how.variant || undefined, fine: how.fine || undefined }, Date.now());
      persist(save);
      return result;
    },
    onClose: (observed) => {
      state.busy = false;
      if (observed) {
        removeCritter(live.site.id, live);
        updateCount();
        refreshCritterLooks(live.species.id);
      }
    },
  });
}

// ---------------------------------------------------------------------------
// Our walk

walkBtn.addEventListener('click', () => {
  openWalk({
    save,
    here: () => {
      const pos = state.pos ?? start;
      return { habitat: state.here, tod: timeOfDay(Date.now(), pos), lat: pos.lat };
    },
    onClose: updateCount,
  });
});

// ---------------------------------------------------------------------------
// Journal

journalBtn.addEventListener('click', () => {
  openJournal({
    save,
    wander: state.wander,
    setWander,
    onClose: () => {
      updateCount();
      refreshCritterLooks(); // a restored backup can change what you've found
    },
  });
});

// Keep the world ticking: critters wander off, new ones appear, dusk falls.
setInterval(refresh, 4000);

if (state.wander) setWander(true);
else startGps();
showPendingToast();

// Dev builds only: lets test scripts reach the map.
if (import.meta.env.DEV) Object.assign(window, { __underfoot: { map, state, save } });
