/**
 * Walks: what you found, how far you went and how long it took.
 *
 * A walk starts by itself the first time anything happens, and ends after an
 * hour with nothing going on (or when you press "Finish our walk"). Finished
 * walks are kept, newest first, as a little memory book.
 */
import { distanceM, type LatLng } from './geo';
import type { Find, SaveData, Walk } from './save';

/** An hour of nothing means the walk is over. */
export const WALK_GAP_MS = 60 * 60 * 1000;
const KEEP_WALKS = 60;

const fresh = (now: number): Walk => ({ start: now, last: now, meters: 0, finds: [], stickers: 0 });

/** Is there anything worth remembering about this walk? */
export const worthKeeping = (w: Walk) => w.finds.length > 0 || w.stickers > 0 || w.meters >= 200;

function archive(data: SaveData, w: Walk) {
  if (!worthKeeping(w)) return;
  const { from: _from, ...kept } = w;
  data.walks = [kept, ...(data.walks ?? [])].slice(0, KEEP_WALKS);
}

/** The walk going on now, starting a new one (and a new hunt) if the last one has ended. */
export function currentWalk(data: SaveData, now: number): Walk {
  if (data.walk && now - data.walk.last <= WALK_GAP_MS) return data.walk;
  if (data.walk) archive(data, data.walk);
  data.walk = fresh(now);
  delete data.hunt;
  return data.walk;
}

/** Count the distance walked. Small GPS wobbles and big GPS jumps are ignored. */
export function noteMove(data: SaveData, pos: LatLng, accuracy: number, now: number): void {
  const w = currentWalk(data, now);
  const here: [number, number] = [pos.lat, pos.lng];
  if (!w.from) {
    w.from = here;
    return;
  }
  const d = distanceM({ lat: w.from[0], lng: w.from[1] }, pos);
  if (d < Math.max(10, Math.min(accuracy, 40))) return;
  if (d < 400) w.meters += d;
  w.from = here;
  w.last = now;
}

export function noteFind(data: SaveData, find: Find, now: number): void {
  const w = currentWalk(data, now);
  w.finds.push(find);
  w.last = now;
}

/** "Finish our walk": put it in the memory book and start afresh. */
export function finishWalk(data: SaveData, now: number): Walk | null {
  const w = data.walk;
  if (!w) return null;
  archive(data, w);
  data.walk = fresh(now);
  delete data.hunt;
  return w;
}

/** "25 minutes", "1 hour 10 minutes". */
export function duration(ms: number): string {
  const mins = Math.max(1, Math.round(ms / 60000));
  if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''}`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h} hour${h > 1 ? 's' : ''}${m ? ` ${m} minute${m > 1 ? 's' : ''}` : ''}`;
}

/** "about 400 m", "about 1.2 km". */
export function distance(m: number): string {
  if (m < 50) return 'a few steps';
  if (m < 1000) return `about ${Math.round(m / 50) * 50} m`;
  return `about ${(Math.round(m / 100) / 10).toFixed(1)} km`;
}
