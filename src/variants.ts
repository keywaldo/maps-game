/**
 * Colour variants: now and then a critter turns up in unusual colours.
 *
 * Whether a spawn is a variant is rolled with the spawn itself, so friends
 * standing in the same place see the same one. Each species has exactly one
 * variant: its palette turned round the colour wheel by an amount picked
 * from its id, with a little extra colour so even grey critters change.
 */
import type { ArtSpec } from './art';
import { hash32 } from './rng';

/** About one critter in 40 is a colour variant. */
export const VARIANT_CHANCE = 1 / 40;

const HEX = /^#[0-9a-f]{6}$/i;

type Hsl = [number, number, number];

function toHsl(hex: string): Hsl {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function toHex([h, s, l]: Hsl): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return '#' + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

/** How far round the colour wheel this species' variant is turned. */
const turnFor = (speciesId: string) => 110 + (hash32(`variant:${speciesId}`) % 140);

function shift(hex: string, turn: number, body: boolean): string {
  const [h, s, l] = toHsl(hex);
  // leave near-black ink and near-white highlights alone (but not a white body)
  if (l < 0.12 || (l > 0.94 && !body)) return hex;
  if (l > 0.94) return toHex([(h + turn) % 360, 0.6, 0.84]);
  // pale colours get a deeper tint, or the change would hardly show
  if (l > 0.76) return toHex([(h + turn) % 360, Math.max(s, 0.6), l - 0.12]);
  return toHex([(h + turn) % 360, Math.max(s, 0.4), l]);
}

/** The species' art spec in its variant colours. */
export function variantArt(speciesId: string, art: ArtSpec): ArtSpec {
  const turn = turnFor(speciesId);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(art)) out[k] = typeof v === 'string' && HEX.test(v) ? shift(v, turn, k === 'c1') : v;
  return out as ArtSpec;
}

const NAMES: [number, string][] = [
  [15, 'Scarlet'],
  [40, 'Amber'],
  [68, 'Golden'],
  [150, 'Green'],
  [195, 'Teal'],
  [250, 'Blue'],
  [290, 'Violet'],
  [335, 'Plum'],
  [360, 'Rose'],
];

/** A short name for the variant's main colour, like "Teal". */
export function variantName(speciesId: string, art: ArtSpec): string {
  const [h, s, l] = toHsl(variantArt(speciesId, art).c1);
  if (s < 0.15) return l > 0.6 ? 'Pale' : 'Ash';
  const name = NAMES.find(([upTo]) => h < upTo)![1];
  if (l > 0.78) return `Pale ${name.toLowerCase()}`;
  if (l < 0.25) return `Dark ${name.toLowerCase()}`;
  return name;
}
