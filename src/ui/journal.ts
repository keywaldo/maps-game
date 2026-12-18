import { colouringUrl, specimenUrl } from '../art';
import { eraseJournal, exportJournal, importJournal, persist, stageFor, toNextStage, type SaveData } from '../save';
import { HABITAT_LABEL, RARITY_LABEL, SPECIES, type Habitat, type Rarity, type Species } from '../species';
import { TIME_LABEL, type TimeOfDay } from '../time';
import { variantArt, variantName } from '../variants';
import { ICON, habitatIcon, timeIcon } from './icons';
import { closeOnBack } from './back';
import { openColouring } from './colour';
import { canSpeak, critterSound, sayButton, setSoundPrefs, wireSayButtons } from './sound';
import { toast, toastAfterReload } from './toast';

type Ctx = {
  save: SaveData;
  wander: boolean;
  setWander: (on: boolean) => void;
  onClose: () => void;
};

const STARS: Record<Rarity, number> = { common: 1, uncommon: 2, rare: 3, elusive: 4 };
const TIMES: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
const HABITATS: Habitat[] = ['town', 'meadow', 'woodland', 'waterside'];

const pad = (n: number) => String(n).padStart(2, '0');

/** A four-pointed sparkle: the mark of a mythical creature. */
const sparkle = (size: number) =>
  `<svg class="sparkle" width="${size}" height="${size}" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M0,-5.5 Q0.8,-0.8 5.5,0 Q0.8,0.8 0,5.5 Q-0.8,0.8 -5.5,0 Q-0.8,-0.8 0,-5.5 Z" fill="currentColor"/></svg>`;

type Filter = Habitat | 'mythical' | 'all';

/** A small pencil: the mark of a fine sketch. */
const ICON_PENCIL = `<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5 L3.4 10.2 L11 2.6 L13.4 5 L5.8 12.6 Z M10 3.6 L12.4 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

export function imageFor(sp: Species, count: number, size: 'small' | 'large' = 'small'): string {
  const stage = stageFor(sp, count);
  if (sp.image && stage !== 'unknown') return sp.image;
  const ink = size === 'large' ? 1.15 : 1.5;
  if (stage === 'unknown') return specimenUrl(sp.id, sp.art, 'silhouette', ink, sp.num);
  return specimenUrl(sp.id, sp.art, stage === 'sketched' ? 'sketch' : 'painted', ink, sp.num);
}

/** A species' colour variant, always painted. */
export function variantImage(sp: Species, size: 'small' | 'large' = 'small'): string {
  if (sp.image) return sp.image;
  return specimenUrl(`${sp.id}~v`, variantArt(sp.id, sp.art), 'painted', size === 'large' ? 1.15 : 1.5, sp.num);
}

/** Your own drawings can't be recoloured, so their variants get a tint instead. */
export const tintClass = (sp: Species, variant: boolean) => (variant && sp.image ? 'tint' : '');

/** How a live critter looks, on the map or in the field: a silhouette until
 *  you've found it, then as in your journal; variants show off their colours. */
export function lookImage(sp: Species, count: number, variant: boolean): string {
  if (count === 0) return specimenUrl(sp.id, sp.art, 'silhouette', 2, sp.num);
  return variant ? variantImage(sp) : imageFor(sp, count);
}

/** Through your glass you can make out more: an unknown critter shows as a
 *  pencil sketch (or in its colours, if it's a variant). */
export function peekImage(sp: Species, count: number, variant: boolean): string {
  if (count > 0 || sp.image) return lookImage(sp, count, variant);
  return variant ? variantImage(sp) : specimenUrl(sp.id, sp.art, 'sketch', 2, sp.num);
}

function stars(r: Rarity): string {
  return `<span class="stars" title="${RARITY_LABEL[r]}">${Array.from({ length: 4 }, (_, i) => (i < STARS[r] ? ICON.starFilled : ICON.star)).join('')}</span>`;
}

export function openJournal(ctx: Ctx): void {
  let filter: Filter = 'all';
  const root = document.createElement('div');
  root.className = 'overlay journal paper';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Field journal');
  document.body.appendChild(root);

  const render = () => {
    const e = ctx.save.entries;
    const found = SPECIES.filter((s) => e[s.id]);
    const painted = SPECIES.filter((s) => ['painted', 'studied'].includes(stageFor(s, e[s.id]?.count ?? 0))).length;
    const studied = SPECIES.filter((s) => stageFor(s, e[s.id]?.count ?? 0) === 'studied').length;
    const variants = SPECIES.filter((s) => e[s.id]?.variants).length;
    const fine = SPECIES.filter((s) => e[s.id]?.fine).length;
    const extras = [
      variants ? `${variants} colour variant${variants > 1 ? 's' : ''}` : '',
      fine ? `${fine} fine sketch${fine > 1 ? 'es' : ''}` : '',
    ].filter(Boolean);
    const list = SPECIES.filter((s) => filter === 'all' || (filter === 'mythical' ? s.mythical : s.habitats.includes(filter)));

    root.innerHTML = `
      <header class="jhead">
        <div>
          <h1 class="hand">Field Journal</h1>
          <p class="sub">${found.length} of ${SPECIES.length} species observed · ${painted} painted · ${studied} studied</p>
          ${extras.length ? `<p class="sub">${extras.join(' · ')}</p>` : ''}
        </div>
        <button class="icon-btn close" type="button" aria-label="Close journal">${ICON.close}</button>
      </header>
      <nav class="tabs" aria-label="Filter by habitat">
        <button type="button" data-f="all" class="${filter === 'all' ? 'on' : ''}">All</button>
        ${HABITATS.map((h) => `<button type="button" data-f="${h}" class="${filter === h ? 'on' : ''}" aria-label="${HABITAT_LABEL[h]}">${habitatIcon(h, 18)}</button>`).join('')}
        <button type="button" data-f="mythical" class="${filter === 'mythical' ? 'on' : ''}" aria-label="Mythical creatures">${sparkle(16)}</button>
      </nav>
      <div class="entries">
        ${list.map((s) => entryCard(s, e[s.id])).join('')}
      </div>
      <footer class="jfoot">
        <label class="toggle">
          <input type="checkbox" class="pref-sound" ${ctx.save.settings?.sound === false ? '' : 'checked'}>
          <span><b>Sounds</b><br><span class="muted">Critters buzz, chirp and ribbit when you find them.</span></span>
        </label>
        ${
          canSpeak()
            ? `<label class="toggle">
          <input type="checkbox" class="pref-voice" ${ctx.save.settings?.voice === false ? '' : 'checked'}>
          <span><b>Read aloud</b><br><span class="muted">Say each critter's name when you find it. Speaker buttons always read.</span></span>
        </label>`
            : ''
        }
        <label class="toggle">
          <input type="checkbox" class="wander" ${ctx.wander ? 'checked' : ''}>
          <span><b>Wander mode</b><br><span class="muted">Tap the map to move, instead of using GPS. For exploring from the sofa.</span></span>
        </label>
        <div class="row">
          <button type="button" class="btn small export">Save a backup</button>
          <label class="btn small">Restore backup<input type="file" accept="application/json,.json" class="import" hidden></label>
        </div>
        <button type="button" class="btn-link danger erase">Delete my journal…</button>
        <p class="credits muted">Map data © OpenStreetMap contributors · tiles by OpenFreeMap</p>
      </footer>`;

    root.querySelector('.close')!.addEventListener('click', close);
    root.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) =>
      b.addEventListener('click', () => {
        filter = b.dataset.f as Filter;
        render();
      }),
    );
    root.querySelectorAll<HTMLButtonElement>('.entry').forEach((b) =>
      b.addEventListener('click', () => {
        const sp = SPECIES.find((s) => s.id === b.dataset.id)!;
        // back on the grid, the card shows any colouring-in done on the plate
        openPlate(sp, ctx.save, () => {
          const fresh = document.createElement('div');
          fresh.innerHTML = entryCard(sp, ctx.save.entries[sp.id]);
          const card = fresh.firstElementChild!;
          b.className = card.className;
          b.innerHTML = card.innerHTML;
        });
      }),
    );
    root.querySelector<HTMLInputElement>('.wander')!.addEventListener('change', (ev) => {
      ctx.wander = (ev.target as HTMLInputElement).checked;
      ctx.setWander(ctx.wander);
    });
    const setPref = (key: 'sound' | 'voice', on: boolean) => {
      ctx.save.settings = { ...ctx.save.settings, [key]: on };
      persist(ctx.save);
      setSoundPrefs({ [key]: on });
    };
    root.querySelector<HTMLInputElement>('.pref-sound')!.addEventListener('change', (ev) => setPref('sound', (ev.target as HTMLInputElement).checked));
    root.querySelector<HTMLInputElement>('.pref-voice')?.addEventListener('change', (ev) => setPref('voice', (ev.target as HTMLInputElement).checked));
    root.querySelector('.export')!.addEventListener('click', () => saveBackup(ctx.save));
    root.querySelector('.erase')!.addEventListener('click', () => confirmErase(ctx.save));
    root.querySelector<HTMLInputElement>('.import')!.addEventListener('change', async (ev) => {
      const file = (ev.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const n = importJournal(ctx.save, await file.text());
        toast(n ? `Restored ${n} journal entr${n === 1 ? 'y' : 'ies'}.` : 'Nothing new in that backup.');
        render();
      } catch {
        toast("That file doesn't look like an Underfoot backup.");
      }
    });
  };

  const close = () => {
    release();
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
    ctx.onClose();
  };
  const release = closeOnBack(close);

  render();
  requestAnimationFrame(() => root.classList.add('open'));
}

/** One card in the journal's grid. Species you've coloured in show your colours. */
function entryCard(s: Species, entry: SaveData['entries'][string] | undefined): string {
  const count = entry?.count ?? 0;
  const stage = stageFor(s, count);
  const marks =
    (entry?.variants ? `<span class="vdot" style="background:${variantArt(s.id, s.art).c1}" title="Colour variant found"></span>` : '') +
    (entry?.fine ? `<span class="fine-mark" title="Fine sketch">${ICON_PENCIL}</span>` : '') +
    (entry?.colours ? `<span class="crayon-mark" title="Coloured in">${ICON.crayon}</span>` : '');
  const src = entry?.colours && !s.image ? colouringUrl(s.id, s.art, entry.colours, s.num) : imageFor(s, count);
  return `<button type="button" class="entry ${stage}" data-id="${s.id}">
    <span class="no">No. ${pad(s.num)}${s.mythical ? ` <span class="myth" title="Mythical">${sparkle(10)}</span>` : ''}</span>
    ${marks ? `<span class="marks">${marks}</span>` : ''}
    <img alt="" src="${src}" loading="lazy">
    <span class="name">${stage === 'unknown' ? '? ? ?' : s.name}</span>
    <span class="clues">${s.habitats.map((h) => habitatIcon(h, 13)).join('')}</span>
  </button>`;
}

function openPlate(sp: Species, save: SaveData, onClose: () => void = () => {}): void {
  const entry = save.entries[sp.id];
  const count = entry?.count ?? 0;
  const stage = stageFor(sp, count);
  const known = stage !== 'unknown';
  const next = toNextStage(sp, count);

  const where = sp.habitats.map((h) => `<span class="chip">${habitatIcon(h, 16)} ${HABITAT_LABEL[h]}</span>`).join('');
  const when = TIMES.map(
    (t) => `<span class="chip ${sp.times.includes(t) ? '' : 'off'}">${timeIcon(t, 16)} ${TIME_LABEL[t]}</span>`,
  ).join('');

  let notes: string;
  if (!known) {
    notes = `<p class="muted">Not yet observed. Look ${sp.habitats.map((h) => HABITAT_LABEL[h].toLowerCase()).join(' or ')}, at ${sp.times.map((t) => TIME_LABEL[t].toLowerCase()).join(', ')}.</p>`;
  } else {
    notes = `<p>${sp.note}</p>`;
    notes +=
      stage === 'studied'
        ? `<p class="study"><span class="hand">Further study:</span> ${sp.study}</p>`
        : `<p class="muted locked">${next!.left} more sighting${next!.left > 1 ? 's' : ''} to ${next!.stage === 'painted' ? 'paint this plate' : 'complete your study'}.</p>`;
  }

  const firstSeen = entry
    ? new Date(entry.first).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  const readOut = known
    ? `${sp.name}. ${sp.note}${stage === 'studied' ? ` ${sp.study}` : ''}`
    : notes;
  const canColour = known && !sp.image;
  let showMine = !!entry?.colours;

  const root = document.createElement('div');
  root.className = 'overlay plate paper';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', known ? sp.name : `Species number ${sp.num}`);
  root.innerHTML = `
    <header class="phead">
      <button class="icon-btn back" type="button" aria-label="Back to journal">${ICON.back}</button>
      <span class="no">No. ${pad(sp.num)}</span>
      ${stars(sp.rarity)}
    </header>
    <div class="plate-art ${stage}">
      <img alt="${known ? sp.name : 'Unknown specimen'}" src="${imageFor(sp, count, 'large')}">
      ${stage === 'studied' ? '<span class="seal hand">Studied</span>' : ''}
      ${entry?.fine ? '<span class="stamp hand">Fine sketch</span>' : ''}
    </div>
    ${canColour ? '<div class="plate-tools"></div>' : ''}
    ${known ? variantSlot(sp, entry?.variants ?? 0) : ''}
    <h2 class="hand name-row">${known ? sp.name : 'Unknown specimen'} ${sayButton(readOut, known ? `Read about the ${sp.name}` : 'Read aloud')}</h2>
    <p class="latin">${known ? sp.latin : '&nbsp;'}</p>
    <p class="rarity">${RARITY_LABEL[sp.rarity]}${sp.mythical ? ` · <span class="mythical">${sparkle(12)} Mythical</span>` : ''}</p>
    <div class="chips">${where}</div>
    <div class="chips">${when}</div>
    <div class="notes">${notes}</div>
    ${entry ? `<p class="muted meta">Sightings: ${count}${entry.fine ? ` · Fine sketches: ${entry.fine}` : ''} · First observed ${firstSeen}</p>` : ''}
    <ol class="stages" aria-label="Journal progress">
      ${(['sketched', 'painted', 'studied'] as const)
        .map((s, i) => `<li class="${['sketched', 'painted', 'studied'].indexOf(stage) >= i ? 'on' : ''}">${s[0].toUpperCase() + s.slice(1)}</li>`)
        .join('')}
    </ol>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));
  const close = () => {
    release();
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
    onClose();
  };
  const release = closeOnBack(close);
  root.querySelector('.back')!.addEventListener('click', close);
  wireSayButtons(root);

  // tap the picture to hear it
  const img = root.querySelector<HTMLImageElement>('.plate-art img')!;
  if (known) img.addEventListener('click', () => critterSound(sp.art, sp.mythical));

  // your own colouring-in, and a way back to the journal's colours
  const tools = root.querySelector<HTMLElement>('.plate-tools');
  const showArt = () => {
    const mine = entry?.colours;
    if (!mine) showMine = false;
    img.src = showMine && mine ? colouringUrl(sp.id, sp.art, mine, sp.num) : imageFor(sp, count, 'large');
    root.querySelector('.plate-art')!.classList.toggle('mine', showMine);
    if (!tools) return;
    tools.innerHTML =
      `<button type="button" class="btn small colour-btn">${ICON.crayon} ${mine ? 'Colour it again' : 'Colour it in'}</button>` +
      (mine ? `<button type="button" class="btn-link swap">${showMine ? "Show the journal's colours" : 'Show my colours'}</button>` : '');
    tools.querySelector('.colour-btn')!.addEventListener('click', () =>
      openColouring(sp, save, () => {
        showMine = !!entry?.colours;
        showArt();
      }),
    );
    tools.querySelector('.swap')?.addEventListener('click', () => {
      showMine = !showMine;
      showArt();
    });
  };
  showArt();
}

/** Each plate has a corner for the species' colour variant, empty until you meet one. */
function variantSlot(sp: Species, seen: number): string {
  if (!seen) {
    return `<div class="variant-slot">
      <span class="q" aria-hidden="true">?</span>
      <p><b class="hand">Colour variant</b><br><span class="muted">Not yet seen. About 1 critter in 40 turns up in unusual colours; look for the sparkle.</span></p>
    </div>`;
  }
  return `<div class="variant-slot found">
    <img alt="${variantName(sp.id, sp.art)} variant" class="${tintClass(sp, true)}" src="${variantImage(sp, 'large')}">
    <p><b class="hand">${variantName(sp.id, sp.art)} variant</b><br><span class="muted">Seen ${seen === 1 ? 'once' : `${seen} times`}.</span></p>
  </div>`;
}

/** Ask before wiping the journal; keeping it is the default. */
function confirmErase(save: SaveData): void {
  const root = document.createElement('div');
  root.className = 'overlay confirm';
  root.setAttribute('role', 'alertdialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'erase-title');
  root.setAttribute('aria-describedby', 'erase-text');
  root.innerHTML = `
    <div class="confirm-card paper">
      <h2 class="hand" id="erase-title">Delete your journal?</h2>
      <p id="erase-text">This removes every sighting, your last position and the saved map of places you've been from this phone. It can't be undone.</p>
      <p class="muted">Want to keep a copy? Save a backup first, and you can restore it any time.</p>
      <div class="row">
        <button type="button" class="btn small keep">Keep my journal</button>
        <button type="button" class="btn small danger go">Delete everything</button>
      </div>
    </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));

  const keep = root.querySelector<HTMLButtonElement>('.keep')!;
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') close();
  };
  const close = () => {
    release();
    document.removeEventListener('keydown', onKey);
    root.classList.remove('open');
    setTimeout(() => root.remove(), 250);
  };
  const release = closeOnBack(close);
  document.addEventListener('keydown', onKey);
  keep.focus();
  keep.addEventListener('click', close);
  root.addEventListener('click', (ev) => {
    if (ev.target === root) close();
  });
  root.querySelector<HTMLButtonElement>('.go')!.addEventListener('click', async (ev) => {
    (ev.currentTarget as HTMLButtonElement).disabled = true;
    eraseJournal(save);
    // the cached map squares show where you've been, so they go too
    if ('caches' in window) await Promise.all(['map-tiles', 'map-index'].map((name) => caches.delete(name).catch(() => false)));
    toastAfterReload('Your journal has been deleted. Here is a fresh one.');
    location.reload();
  });
}

async function saveBackup(save: SaveData): Promise<void> {
  const text = exportJournal(save);
  const name = `underfoot-journal-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([text], name, { type: 'application/json' });
  // Phones: the share sheet lets you save to Files / send to yourself.
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Underfoot journal backup' });
      return;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return; // closed the share sheet
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
