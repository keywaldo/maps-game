import { describe, expect, it } from 'vitest';
import { colourableParts, renderColouring } from './art';
import { fits, pickPrompts, PROMPTS, seasonAt, type Season } from './hunts';
import { mulberry32 } from './rng';
import { eraseJournal, exportJournal, importJournal, type SaveData } from './save';
import { SPECIES, type Habitat } from './species';
import type { TimeOfDay } from './time';
import { CRAYONS } from './crayons';
import { currentWalk, distance, duration, finishWalk, noteFind, noteMove, WALK_GAP_MS } from './walks';

const HABITATS: (Habitat | null)[] = ['town', 'meadow', 'woodland', 'waterside', null];
const TIMES: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const fresh = (): SaveData => ({ v: 1, entries: {}, seen: {} });
const T0 = Date.UTC(2026, 5, 6, 9, 0, 0);
const MIN = 60_000;
// ~11 m per 0.0001° of latitude
const at = (north: number) => ({ lat: 51.5 + north * 0.0001, lng: -0.12 });

describe('walks', () => {
  it('count the distance walked, ignoring GPS wobble and jumps', () => {
    const save = fresh();
    noteMove(save, at(0), 8, T0);
    noteMove(save, at(0.3), 8, T0 + MIN); // a 3 m wobble
    expect(save.walk!.metres).toBe(0);
    for (let i = 1; i <= 10; i++) noteMove(save, at(i * 2), 8, T0 + i * MIN); // 10 steps of ~22 m
    expect(save.walk!.metres).toBeGreaterThan(200);
    expect(save.walk!.metres).toBeLessThan(250);
    const before = save.walk!.metres;
    noteMove(save, at(200), 8, T0 + 12 * MIN); // a 2 km GPS jump
    expect(save.walk!.metres).toBe(before);
  });

  it('end after an hour of nothing, and go in the memory book', () => {
    const save = fresh();
    noteFind(save, { id: SPECIES[0].id, at: T0, isNew: true }, T0);
    save.hunt = { prompts: ['bird', 'red', 'leaf'], found: [true, false, false], started: T0 };
    expect(currentWalk(save, T0 + 30 * MIN).start).toBe(T0);
    const next = currentWalk(save, T0 + WALK_GAP_MS + MIN);
    expect(next.start).toBe(T0 + WALK_GAP_MS + MIN);
    expect(save.walks).toHaveLength(1);
    expect(save.walks![0].finds).toHaveLength(1);
    expect(save.hunt).toBeUndefined();
  });

  it('are only remembered when something happened', () => {
    const save = fresh();
    noteMove(save, at(0), 8, T0);
    noteMove(save, at(5), 8, T0 + MIN); // ~55 m
    expect(finishWalk(save, T0 + 2 * MIN)).not.toBeNull();
    expect(save.walks ?? []).toHaveLength(0);
    noteFind(save, { id: SPECIES[1].id, at: T0 + 3 * MIN }, T0 + 3 * MIN);
    finishWalk(save, T0 + 4 * MIN);
    expect(save.walks).toHaveLength(1);
    expect(save.walks![0]).not.toHaveProperty('from');
    expect(save.walk!.finds).toHaveLength(0);
  });

  it('are described in words', () => {
    expect(duration(25 * MIN)).toBe('25 minutes');
    expect(duration(70 * MIN)).toBe('1 hour 10 minutes');
    expect(duration(10_000)).toBe('1 minute');
    expect(distance(20)).toBe('a few steps');
    expect(distance(412)).toBe('about 400 m');
    expect(distance(1350)).toBe('about 1.4 km');
  });
});

describe('nature hunts', () => {
  it('have unique ids', () => {
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length);
  });

  it('always give three different things that suit the place, time and season', () => {
    const rand = mulberry32(7);
    for (const habitat of HABITATS)
      for (const tod of TIMES)
        for (const season of SEASONS)
          for (let k = 0; k < 5; k++) {
            const here = { habitat, tod, season };
            const ids = pickPrompts(here, rand);
            expect(ids).toHaveLength(3);
            expect(new Set(ids).size).toBe(3);
            const ps = ids.map((id) => PROMPTS.find((p) => p.id === id)!);
            expect(ps.every((p) => fits(p, here))).toBe(true);
            expect(new Set(ps.map((p) => p.emoji)).size).toBe(3);
          }
  });

  it("don't repeat the last hunt when there's a choice", () => {
    const here = { habitat: 'meadow' as const, tod: 'day' as const, season: 'summer' as const };
    const rand = mulberry32(3);
    for (let k = 0; k < 50; k++) {
      const first = pickPrompts(here, rand);
      const next = pickPrompts(here, rand, first);
      expect(next.some((id) => first.includes(id))).toBe(false);
    }
  });

  it('know the seasons on both sides of the world', () => {
    expect(seasonAt(new Date(2026, 6, 1), 51)).toBe('summer');
    expect(seasonAt(new Date(2026, 6, 1), -33)).toBe('winter');
    expect(seasonAt(new Date(2026, 11, 18), 42)).toBe('winter');
    expect(seasonAt(new Date(2026, 3, 10), -37)).toBe('autumn');
  });
});

describe('colouring in', () => {
  it('every species has parts to colour, and draws with or without colours', () => {
    for (const sp of SPECIES) {
      const parts = colourableParts(sp.art);
      expect(parts.length, sp.id).toBeGreaterThan(1);
      const blank = renderColouring(sp.art, {}, { interactive: true });
      expect(blank).toContain(`data-i="${parts[0]}"`);
      const colours = Object.fromEntries(parts.map((i, k) => [i, CRAYONS[k % CRAYONS.length].c]));
      const done = renderColouring(sp.art, colours);
      expect(done).toContain(CRAYONS[0].c);
      expect(done).not.toContain('data-i');
    }
  });

  it('crayons are proper colours', () => {
    expect(CRAYONS.length).toBeGreaterThanOrEqual(10);
    for (const k of CRAYONS) expect(k.c).toMatch(/^#[0-9a-f]{6}$/i);
  });
});

describe('backups', () => {
  it('carry colouring, stickers and walks, but not where you stood', () => {
    const save = fresh();
    save.entries['moss-snail'] = { count: 2, first: T0, last: T0, colours: { '0': '#d9473a' } };
    save.stickers = [{ prompt: 'duck', at: T0 }];
    noteMove(save, at(0), 8, T0);
    noteFind(save, { id: 'moss-snail', at: T0, isNew: true }, T0);
    const text = exportJournal(save);
    expect(text).not.toContain('"from"');

    const other = fresh();
    importJournal(other, text);
    expect(other.entries['moss-snail'].colours).toEqual({ '0': '#d9473a' });
    expect(other.stickers).toEqual([{ prompt: 'duck', at: T0 }]);
    expect(other.walks).toHaveLength(1);
    // importing again adds nothing new
    expect(importJournal(other, text)).toBe(0);
  });

  it('ignore anything odd in a backup file', () => {
    const save = fresh();
    const text = JSON.stringify({
      v: 1,
      entries: { 'moss-snail': { count: 1, first: 1, last: 1, colours: { '0': 'red"/><script>', '1': '#62bdf0', x: '#000000' } } },
      walks: [{ start: 5, last: 9, metres: '<b>', stickers: '<img>', finds: [{ id: 'moss-snail', at: 5, isNew: '<i>' }, { id: 'nope', at: 5 }] }],
    });
    importJournal(save, text);
    expect(save.entries['moss-snail'].colours).toEqual({ '1': '#62bdf0' });
    expect(save.walks![0]).toEqual({ start: 5, last: 9, metres: 0, stickers: 0, finds: [{ id: 'moss-snail', at: 5 }] });
  });

  it('erasing the journal clears walks, hunts and stickers but keeps settings', () => {
    const save = fresh();
    save.settings = { sound: false };
    save.stickers = [{ prompt: 'duck', at: T0 }];
    noteFind(save, { id: 'moss-snail', at: T0 }, T0);
    save.hunt = { prompts: ['bird', 'red', 'leaf'], found: [false, false, false], started: T0 };
    finishWalk(save, T0 + MIN);
    eraseJournal(save);
    expect(save).toEqual({ v: 1, entries: {}, seen: {}, settings: { sound: false } });
  });
});
