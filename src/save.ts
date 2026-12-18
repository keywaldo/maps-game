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
  /** Your own colouring-in: part number → crayon colour. */
  colours?: Record<string, string>;
};

/** Something found on a walk. */
export type Find = { id: string; at: number; isNew?: boolean; variant?: boolean; fine?: boolean };

export type Walk = {
  start: number;
  /** Last time anything happened: moving or finding. */
  last: number;
  metres: number;
  finds: Find[];
  stickers: number;
  /** Where distance was last counted from (kept only on this phone). */
  from?: [number, number];
};

/** A "Can you spot…?" hunt: three things to find in the real world. */
export type Hunt = { prompts: string[]; found: boolean[]; started: number; done?: boolean };

export type Sticker = { prompt: string; at: number };

export type Settings = { sound?: boolean; voice?: boolean };

export type SaveData = {
  v: 1;
  entries: Record<string, Entry>;
  /** Spawn ids already observed, so they disappear from the map. */
  seen: Record<string, number>;
  lastPos?: [number, number];
  wander?: boolean;
  settings?: Settings;
  /** The walk going on now, and earlier ones (newest first). */
  walk?: Walk;
  walks?: Walk[];
  hunt?: Hunt;
  stickers?: Sticker[];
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
  delete data.walk;
  delete data.walks;
  delete data.hunt;
  delete data.stickers;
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

/** A colouring-in from a backup file: part numbers to "#rrggbb" colours, nothing else. */
function cleanColours(v: unknown): Record<string, string> | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const out = Object.fromEntries(
    Object.entries(v as Record<string, unknown>).filter(([k, c]) => /^\d{1,3}$/.test(k) && typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)),
  ) as Record<string, string>;
  return Object.keys(out).length ? out : undefined;
}

/** A find from a backup file, keeping only what the game uses. */
function cleanFind(f: Partial<Find> | null | undefined): Find | null {
  if (!f || typeof f.id !== 'string' || !SPECIES_BY_ID.has(f.id)) return null;
  const out: Find = { id: f.id, at: num(f.at) };
  if (f.isNew === true) out.isNew = true;
  if (f.variant === true) out.variant = true;
  if (f.fine === true) out.fine = true;
  return out;
}

export function exportJournal(data: SaveData): string {
  // walks are kept without the "from" point, which is a place you stood
  const walks = [data.walk, ...(data.walks ?? [])].filter((w): w is Walk => !!w).map(({ from: _from, ...w }) => w);
  return JSON.stringify({ v: 1, entries: data.entries, stickers: data.stickers ?? [], walks }, null, 1);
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
      const colours = mine?.colours ?? cleanColours(e.colours);
      if (colours) merged.colours = { ...colours };
      data.entries[id] = merged;
      n++;
    } else if (!mine.colours && cleanColours(e.colours)) {
      mine.colours = cleanColours(e.colours);
      n++;
    }
  }
  // stickers and past walks: add any we don't have yet
  const stickers = Array.isArray(incoming.stickers) ? incoming.stickers : [];
  const have = new Set((data.stickers ?? []).map((s) => `${s.at}|${s.prompt}`));
  for (const st of stickers) {
    if (typeof st?.at === 'number' && typeof st.prompt === 'string' && !have.has(`${st.at}|${st.prompt}`)) {
      (data.stickers ??= []).push({ prompt: st.prompt, at: st.at });
      n++;
    }
  }
  data.stickers?.sort((a, b) => b.at - a.at);
  const walks = Array.isArray(incoming.walks) ? incoming.walks : [];
  const starts = new Set([data.walk?.start, ...(data.walks ?? []).map((w) => w.start)]);
  for (const w of walks) {
    if (typeof w?.start === 'number' && Array.isArray(w.finds) && !starts.has(w.start)) {
      (data.walks ??= []).push({ start: w.start, last: num(w.last) || w.start, metres: num(w.metres), finds: w.finds.map(cleanFind).filter((f): f is Find => !!f), stickers: num(w.stickers) });
      n++;
    }
  }
  data.walks?.sort((a, b) => b.start - a.start);
  persist(data);
  return n;
}
