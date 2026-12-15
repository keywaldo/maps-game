import { validateStyleMin } from '@maplibre/maplibre-gl-style-spec';
import { describe, expect, it } from 'vitest';
import { renderSpecimen } from './art';
import { distanceM } from './geo';
import { journalStyle } from './mapStyle';
import { eraseJournal, importJournal, recordObservation, stageFor, type SaveData } from './save';
import { candidates, pickSpecies, SPAWN_CHANCE, spawnSitesNear } from './spawns';
import { SPECIES, SPECIES_BY_ID, type Habitat } from './species';
import { timeOfDay, type TimeOfDay } from './time';

const HABITATS: Habitat[] = ['town', 'meadow', 'woodland', 'waterside'];
const TIMES: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
const PARK = { lat: 42.3541, lng: -71.0702 };
const NOW = Date.UTC(2026, 11, 11, 15, 0, 0);

describe('spawns', () => {
  it('are the same for everyone at the same place and time', () => {
    const a = spawnSitesNear(PARK, 300, NOW);
    const b = spawnSitesNear({ ...PARK }, 300, NOW);
    expect(a.length).toBeGreaterThan(0);
    expect(b).toEqual(a);
  });

  it('stay within the radius and are live right now', () => {
    for (const s of spawnSitesNear(PARK, 300, NOW)) {
      expect(distanceM(PARK, s)).toBeLessThanOrEqual(300);
      expect(s.startsAt).toBeLessThanOrEqual(NOW);
      expect(s.expiresAt).toBeGreaterThan(NOW);
      expect(s.expiresAt - s.startsAt).toBe(20 * 60 * 1000);
    }
  });

  it('are about as dense as intended', () => {
    // Sample many places/times; each grid square should hold a critter ~SPAWN_CHANCE of the time.
    let sites = 0;
    let area = 0;
    for (let i = 0; i < 40; i++) {
      const p = { lat: 40 + i * 0.37, lng: -120 + i * 2.1 };
      sites += spawnSitesNear(p, 250, NOW + i * 7_777_777).length;
      const cell = (40075016.686 * Math.cos((p.lat * Math.PI) / 180)) / 2 ** 19;
      area += (Math.PI * 250 * 250) / (cell * cell);
    }
    expect(sites / area).toBeGreaterThan(SPAWN_CHANCE * 0.8);
    expect(sites / area).toBeLessThan(SPAWN_CHANCE * 1.2);
  });

  it('change over time, a few at a time', () => {
    const a = new Set(spawnSitesNear(PARK, 300, NOW).map((s) => s.id));
    const b = new Set(spawnSitesNear(PARK, 300, NOW + 3 * 60 * 1000).map((s) => s.id));
    const same = [...a].filter((id) => b.has(id)).length;
    expect(same).toBeGreaterThan(0);
    expect(same).toBeLessThan(Math.max(a.size, b.size) + 1);
  });
});

describe('species', () => {
  it('have unique ids and numbers in order', () => {
    expect(new Set(SPECIES.map((s) => s.id)).size).toBe(SPECIES.length);
    SPECIES.forEach((s, i) => expect(s.num).toBe(i + 1));
  });

  it('cover every habitat at every time of day, with commons and rarities', () => {
    for (const h of HABITATS) {
      for (const t of TIMES) {
        const here = candidates(h, t);
        expect(here.filter((s) => s.rarity === 'common').length, `commons in ${h} at ${t}`).toBeGreaterThanOrEqual(4);
        for (const r of ['uncommon', 'rare', 'elusive'] as const) {
          expect(here.some((s) => s.rarity === r), `${r} in ${h} at ${t}`).toBe(true);
        }
      }
    }
  });

  it('have unique names, and a good share of mythical creatures', () => {
    expect(new Set(SPECIES.map((s) => s.name)).size).toBe(SPECIES.length);
    const mythical = SPECIES.filter((s) => s.mythical).length;
    expect(mythical).toBeGreaterThan(SPECIES.length / 3);
    expect(mythical).toBeLessThan(SPECIES.length / 2);
  });

  it('picks respect habitat and time, and rarity weights', () => {
    const counts: Record<string, number> = { common: 0, uncommon: 0, rare: 0, elusive: 0 };
    for (let i = 0; i < 4000; i++) {
      const h = HABITATS[i % 4];
      const t = TIMES[Math.floor(i / 4) % 4];
      const s = pickSpecies([(i * 0.6180339887) % 1, (i * 0.7548776662) % 1], h, t)!;
      expect(s.habitats).toContain(h);
      expect(s.times).toContain(t);
      counts[s.rarity]++;
    }
    expect(counts.common).toBeGreaterThan(counts.uncommon);
    expect(counts.uncommon).toBeGreaterThan(counts.rare);
    expect(counts.rare).toBeGreaterThan(counts.elusive);
    expect(counts.elusive).toBeGreaterThan(0);
  });

  it('all draw cleanly in every mode', () => {
    for (const s of SPECIES) {
      for (const mode of ['sketch', 'painted', 'silhouette'] as const) {
        const svg = renderSpecimen(s.art, { mode, animate: true });
        expect(svg, `${s.id} ${mode}`).not.toMatch(/NaN|undefined/);
        expect(svg.startsWith('<svg')).toBe(true);
      }
    }
  });
});

describe('time of day', () => {
  it('follows the sun', () => {
    // Boston, midsummer (UTC-4)
    expect(timeOfDay(Date.UTC(2026, 5, 21, 16, 0), PARK)).toBe('day'); // noon
    expect(timeOfDay(Date.UTC(2026, 5, 21, 7, 0), PARK)).toBe('night'); // 3am
    expect(timeOfDay(Date.UTC(2026, 5, 21, 9, 30), PARK)).toBe('dawn'); // 5:30am
    expect(timeOfDay(Date.UTC(2026, 5, 22, 0, 45), PARK)).toBe('dusk'); // 8:45pm
    // Boston, midwinter (UTC-5): already dark at 6pm
    expect(timeOfDay(Date.UTC(2026, 11, 21, 23, 0), PARK)).toBe('night');
  });
});

describe('map style', () => {
  it('is a valid MapLibre style', () => {
    const errors = validateStyleMin(journalStyle());
    expect(errors.map((e) => e.message)).toEqual([]);
  });
});

describe('journal', () => {
  const fresh = (): SaveData => ({ v: 1, entries: {}, seen: {} });

  it('moves from sketched to painted to studied', () => {
    const snail = SPECIES_BY_ID.get('teacup-snail')!; // common: painted at 3, studied at 8
    expect(stageFor(snail, 0)).toBe('unknown');
    expect(stageFor(snail, 1)).toBe('sketched');
    expect(stageFor(snail, 3)).toBe('painted');
    expect(stageFor(snail, 8)).toBe('studied');
  });

  it('records sightings and hides that spawn', () => {
    const save = fresh();
    const sp = SPECIES_BY_ID.get('gilded-scarab')!; // elusive: painted on first sighting
    const r = recordObservation(save, sp, 'a.b.1', [42.35412, -71.07021]);
    expect(r.isNew).toBe(true);
    expect(r.after).toBe('painted');
    expect(save.seen['a.b.1']).toBeDefined();
    expect(save.entries[sp.id].firstWhere).toEqual([42.354, -71.07]);
    const r2 = recordObservation(save, sp, 'a.b.2', [0, 0]);
    expect(r2.isNew).toBe(false);
    expect(r2.after).toBe('studied');
  });

  it('can be erased completely', () => {
    const data: SaveData = { v: 1, entries: {}, seen: {}, lastPos: [42.35, -71.07], wander: true };
    recordObservation(data, SPECIES[0], 'spawn-1', [42.35, -71.07]);
    eraseJournal(data);
    expect(data).toEqual({ v: 1, entries: {}, seen: {} });
  });

  it('merges a backup without losing progress', () => {
    const save = fresh();
    save.entries['moss-snail'] = { count: 5, first: 100, last: 500 };
    const backup = JSON.stringify({
      v: 1,
      entries: { 'moss-snail': { count: 2, first: 50, last: 60 }, 'moonfrog': { count: 1, first: 70, last: 70 }, 'not-a-bug': { count: 9, first: 1, last: 1 } },
    });
    expect(importJournal(save, backup)).toBe(2);
    expect(save.entries['moss-snail']).toMatchObject({ count: 5, first: 50, last: 500 });
    expect(save.entries['moonfrog'].count).toBe(1);
    expect(save.entries['not-a-bug']).toBeUndefined();
    expect(() => importJournal(save, '{"hello":1}')).toThrow();
  });
});
