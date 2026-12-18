/**
 * "Can you spot…?" hunts: three real things to look for on a walk.
 *
 * Nothing here is checked by the phone: you look together and tick them off
 * yourselves. The point is to look up from the screen at the real world.
 * Prompts suit where you are, the time of day and the season, and only ever
 * ask you to spot things, never to pick or touch them.
 */
import type { Habitat } from './species';
import type { TimeOfDay } from './time';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type Prompt = {
  id: string;
  emoji: string;
  /** Short, for the tile: "a bird". */
  text: string;
  where?: Habitat[];
  when?: TimeOfDay[];
  seasons?: Season[];
};

const DAY: TimeOfDay[] = ['dawn', 'day', 'dusk'];
const DARK: TimeOfDay[] = ['dusk', 'night', 'dawn'];
const WARM: Season[] = ['spring', 'summer', 'autumn'];

export const PROMPTS: Prompt[] = [
  // anywhere, any time
  { id: 'bird', emoji: '🐦', text: 'a bird' },
  { id: 'red', emoji: '🔴', text: 'something red' },
  { id: 'yellow', emoji: '🟡', text: 'something yellow' },
  { id: 'blue', emoji: '🔵', text: 'something blue' },
  { id: 'green', emoji: '🟢', text: 'something green' },
  { id: 'round', emoji: '⚪', text: 'something round' },
  { id: 'heart', emoji: '❤️', text: 'something shaped like a heart' },
  { id: 'leaf', emoji: '🍃', text: 'a leaf' },
  { id: 'big-leaf', emoji: '🍁', text: 'a leaf bigger than your hand' },
  { id: 'tall-tree', emoji: '🌳', text: 'a really tall tree' },
  { id: 'bark', emoji: '🪵', text: 'bumpy tree bark' },
  { id: 'stick', emoji: '🥢', text: 'a stick shaped like a letter' },
  { id: 'stone', emoji: '🪨', text: 'a smooth stone' },
  { id: 'dog', emoji: '🐕', text: 'a dog' },
  { id: 'cat', emoji: '🐈', text: 'a cat' },
  { id: 'squirrel', emoji: '🐿️', text: 'a squirrel' },
  { id: 'feather', emoji: '🪶', text: 'a feather' },
  { id: 'puddle', emoji: '💧', text: 'a puddle' },
  { id: 'footprint', emoji: '👣', text: 'a footprint' },
  { id: 'listen', emoji: '👂', text: 'a bird singing (listen!)' },
  { id: 'wind', emoji: '🌬️', text: 'something moving in the wind' },
  { id: 'hole', emoji: '🕳️', text: 'a hole in a tree or the ground' },
  { id: 'fuzzy', emoji: '🧸', text: 'something that looks fuzzy' },
  { id: 'bench', emoji: '🪑', text: 'a bench' },
  { id: 'sign', emoji: '🪧', text: 'a sign with letters on it' },
  { id: 'stripes', emoji: '🦓', text: 'something stripy' },
  { id: 'three', emoji: '3️⃣', text: 'three of the same thing' },
  { id: 'spots', emoji: '🐞', text: 'something spotty' },
  { id: 'web', emoji: '🕸️', text: 'a spider web' },
  { id: 'bug', emoji: '🪲', text: 'a real bug', seasons: WARM },
  { id: 'ant', emoji: '🐜', text: 'an ant', seasons: WARM },
  { id: 'snail', emoji: '🐌', text: 'a real snail', seasons: WARM },
  { id: 'worm', emoji: '🪱', text: 'a worm', seasons: WARM },
  { id: 'flower', emoji: '🌼', text: 'a flower', seasons: WARM },
  { id: 'butterfly', emoji: '🦋', text: 'a butterfly', when: ['day'], seasons: ['spring', 'summer'] },
  { id: 'bee', emoji: '🐝', text: 'a bee', when: ['day'], seasons: ['spring', 'summer'] },
  // light and dark
  { id: 'shadow', emoji: '👤', text: 'your own shadow', when: ['day'] },
  { id: 'cloud', emoji: '☁️', text: 'a cloud shaped like an animal', when: DAY },
  { id: 'moon', emoji: '🌙', text: 'the moon', when: DARK },
  { id: 'star', emoji: '⭐', text: 'a star in the sky', when: ['night'] },
  { id: 'lamp', emoji: '💡', text: 'a street light that is on', when: ['dusk', 'night'] },
  { id: 'window', emoji: '🪟', text: 'a window with a light on', when: ['dusk', 'night'], where: ['town'] },
  // places
  { id: 'bike', emoji: '🚲', text: 'a bicycle', where: ['town'] },
  { id: 'red-car', emoji: '🚗', text: 'a red car', where: ['town'] },
  { id: 'gate', emoji: '🚪', text: 'a gate', where: ['town', 'meadow'] },
  { id: 'chimney', emoji: '🏠', text: 'a chimney', where: ['town'] },
  { id: 'flowerpot', emoji: '🪴', text: 'a plant in a pot', where: ['town'] },
  { id: 'grass', emoji: '🌾', text: 'grass taller than your knees', where: ['meadow', 'waterside'] },
  { id: 'dandelion', emoji: '🌼', text: 'a dandelion', where: ['meadow', 'town'], seasons: ['spring', 'summer'] },
  { id: 'clover', emoji: '☘️', text: 'a clover leaf', where: ['meadow'], seasons: WARM },
  { id: 'path', emoji: '🛤️', text: 'a path that curves', where: ['meadow', 'woodland'] },
  { id: 'moss', emoji: '🌿', text: 'some soft green moss', where: ['woodland'] },
  { id: 'mushroom', emoji: '🍄', text: 'a real mushroom (just look!)', where: ['woodland', 'meadow'], seasons: ['summer', 'autumn'] },
  { id: 'pinecone', emoji: '🌲', text: 'a pinecone', where: ['woodland'] },
  { id: 'log', emoji: '🪵', text: 'a fallen log', where: ['woodland'] },
  { id: 'duck', emoji: '🦆', text: 'a duck', where: ['waterside'] },
  { id: 'ripples', emoji: '🌊', text: 'ripples on the water', where: ['waterside'] },
  { id: 'bridge', emoji: '🌉', text: 'a bridge', where: ['waterside', 'town'] },
  { id: 'reeds', emoji: '🎋', text: 'reeds by the water', where: ['waterside'] },
  // seasons
  { id: 'bare-tree', emoji: '🍂', text: 'a tree with no leaves', seasons: ['winter'] },
  { id: 'evergreen', emoji: '🌲', text: 'a tree that stays green in winter', seasons: ['winter'] },
  { id: 'frost', emoji: '❄️', text: 'frost or ice', seasons: ['winter'], when: ['dawn', 'day'] },
  { id: 'dragon-breath', emoji: '🐉', text: 'your breath, like a dragon', seasons: ['winter'] },
  { id: 'twinkly', emoji: '✨', text: 'twinkly lights', seasons: ['winter'], where: ['town'] },
  { id: 'blossom', emoji: '🌸', text: 'blossom on a tree', seasons: ['spring'] },
  { id: 'crunchy', emoji: '🍂', text: 'a crunchy leaf to step on', seasons: ['autumn'] },
  { id: 'acorn', emoji: '🌰', text: 'an acorn or a conker', seasons: ['autumn'] },
];

export const PROMPTS_BY_ID = new Map(PROMPTS.map((p) => [p.id, p]));

export function seasonAt(date: Date, lat: number): Season {
  const m = date.getMonth(); // 0 = January
  const north: Season[] = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
  const s = north[m];
  if (lat >= 0) return s;
  return ({ winter: 'summer', spring: 'autumn', summer: 'winter', autumn: 'spring' } as const)[s];
}

export function fits(p: Prompt, at: { habitat: Habitat | null; tod: TimeOfDay; season: Season }): boolean {
  if (p.when && !p.when.includes(at.tod)) return false;
  if (p.seasons && !p.seasons.includes(at.season)) return false;
  if (p.where && (!at.habitat || !p.where.includes(at.habitat))) return false;
  return true;
}

/** Pick three things to spot that suit here and now, avoiding the ones just asked for. */
export function pickPrompts(
  at: { habitat: Habitat | null; tod: TimeOfDay; season: Season },
  rand: () => number,
  avoid: string[] = [],
): string[] {
  const ok = PROMPTS.filter((p) => fits(p, at));
  const fresh = ok.filter((p) => !avoid.includes(p.id));
  const pool = fresh.length >= 3 ? fresh : ok;
  // something to do with where you are, if there is one, makes it feel local
  const local = pool.filter((p) => p.where || p.seasons || p.when);
  const out: Prompt[] = [];
  if (local.length) out.push(local[Math.floor(rand() * local.length)]);
  for (let tries = 0; out.length < 3 && tries < 500; tries++) {
    const p = pool[Math.floor(rand() * pool.length)];
    if (!out.includes(p) && !out.some((o) => o.emoji === p.emoji)) out.push(p);
  }
  return out.map((p) => p.id);
}
