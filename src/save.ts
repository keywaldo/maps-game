/** The journal, saved on this phone (localStorage). */
import { SPECIES_BY_ID, STAGE_AT, type Species } from './species';

export type Entry = {
  count: number;
  first: number;
  last: number;
  /** Rounded to ~100 m; only ever stored on this device. */
  firstWhere?: [number, number];
  /** Sightings of its colour variant. */
  variants?: number;
  /** Sketches made while keeping it steadily in the glass. */
  fine?: number;
};

export type SaveData = {
  v: 1;
  entries: Record<string, Entry>;
  /** Spawn ids already observed, so they disappear from the map. */
  seen: Record<string, number>;
  lastPos?: [number, number];
  wander?: boolean;
};

const KEY = 'underfoot:v1';
const SEEN_TTL_MS = 3 * 60 * 60 * 1000;

export function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw) as SaveData;
      if (data && data.v === 1 && data.entries) return prune({ ...data, seen: data.seen ?? {} });
    }
  } catch {
    // fall through to a fresh journal
  }
  return { v: 1, entries: {}, seen: {} };
}

export function persist(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // storage full or blocked (private browsing): the game still works, it just won't remember
  }
}

function prune(data: SaveData): SaveData {
  const cutoff = Date.now() - SEEN_TTL_MS;
  for (const [id, at] of Object.entries(data.seen)) if (at < cutoff) delete data.seen[id];
  for (const id of Object.keys(data.entries)) if (!SPECIES_BY_ID.has(id)) delete data.entries[id];
  return data;
}

/**
 * Wipe everything this app has saved on this phone. `data` is cleared in
 * place, so anything still holding it can only ever save an empty journal.
 */
export function eraseJournal(data: SaveData): void {
  data.entries = {};
  data.seen = {};
  delete data.lastPos;
  delete data.wander;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked: there was nothing saved to remove
  }
}

export type Stage = 'unknown' | 'sketched' | 'painted' | 'studied';

export function stageFor(species: Species, count: number): Stage {
  if (count <= 0) return 'unknown';
  const t = STAGE_AT[species.rarity];
  if (count >= t.studied) return 'studied';
  if (count >= t.painted) return 'painted';
  return 'sketched';
}

/** Sightings still needed to reach the next stage, or null when fully studied. */
export function toNextStage(species: Species, count: number): { stage: Stage; left: number } | null {
  const t = STAGE_AT[species.rarity];
  if (count < t.painted) return { stage: 'painted', left: t.painted - count };
  if (count < t.studied) return { stage: 'studied', left: t.studied - count };
  return null;
}

export type ObserveResult = {
  isNew: boolean;
  before: Stage;
  after: Stage;
  entry: Entry;
  /** This was a colour variant, and the first one of this species. */
  newVariant: boolean;
  /** This was a fine sketch, and the first fine one of this species. */
  firstFine: boolean;
};

export type HowSeen = { variant?: boolean; fine?: boolean };

export function recordObservation(
  data: SaveData,
  species: Species,
  spawnId: string,
  where: [number, number],
  how: HowSeen = {},
): ObserveResult {
  const now = Date.now();
  const prev = data.entries[species.id];
  const before = stageFor(species, prev?.count ?? 0);
  const entry: Entry = prev
    ? { ...prev, count: prev.count + 1, last: now }
    : { count: 1, first: now, last: now, firstWhere: [round3(where[0]), round3(where[1])] };
  if (how.variant) entry.variants = (entry.variants ?? 0) + 1;
  if (how.fine) entry.fine = (entry.fine ?? 0) + 1;
  data.entries[species.id] = entry;
  data.seen[spawnId] = now;
  persist(data);
  return {
    isNew: !prev,
    before,
    after: stageFor(species, entry.count),
    entry,
    newVariant: !!how.variant && entry.variants === 1,
    firstFine: !!how.fine && entry.fine === 1,
  };
}

const round3 = (n: number) => Math.round(n * 1000) / 1000;
const num = (v: unknown) => (typeof v === 'number' && v > 0 ? Math.floor(v) : 0);

export function exportJournal(data: SaveData): string {
  return JSON.stringify({ v: 1, entries: data.entries }, null, 1);
}

export function importJournal(data: SaveData, text: string): number {
  const incoming = JSON.parse(text) as Partial<SaveData>;
  if (!incoming || incoming.v !== 1 || typeof incoming.entries !== 'object') throw new Error('Not an Underfoot journal file');
  let n = 0;
  for (const [id, e] of Object.entries(incoming.entries ?? {})) {
    if (!SPECIES_BY_ID.has(id) || typeof e?.count !== 'number') continue;
    const mine = data.entries[id];
    // merge: keep the larger counts and the earliest first sighting
    const more = (k: 'variants' | 'fine') => (e[k] ?? 0) > (mine?.[k] ?? 0);
    if (!mine || e.count > mine.count || e.first < mine.first || more('variants') || more('fine')) {
      const merged: Entry = {
        count: Math.max(mine?.count ?? 0, e.count),
        first: Math.min(mine?.first ?? Infinity, e.first),
        last: Math.max(mine?.last ?? 0, e.last),
        firstWhere: mine && mine.first <= e.first ? mine.firstWhere : e.firstWhere,
      };
      const variants = Math.max(mine?.variants ?? 0, num(e.variants));
      const fine = Math.max(mine?.fine ?? 0, num(e.fine));
      if (variants) merged.variants = variants;
      if (fine) merged.fine = fine;
      data.entries[id] = merged;
      n++;
    }
  }
  persist(data);
  return n;
}
