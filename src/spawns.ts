/**
 * Where and when critters appear.
 *
 * The world is cut into a grid of small squares (Web-Mercator tiles at zoom
 * 19, about 50–75 m across). Each square, in each 20-minute window, either
 * holds one critter or doesn't, decided by hashing the square and the window.
 * There's no server: everyone who stands in the same place at the same time
 * computes the same answer, so friends walking together see the same critters.
 *
 * Each square starts its windows at a different offset, so things appear and
 * wander off one at a time instead of all at once.
 */
import { distanceM, fromTile, tileSizeM, toTile, type LatLng } from './geo';
import { hash32, hashUnit, mulberry32 } from './rng';
import { SPECIES, type Habitat, type Rarity, type Species } from './species';
import type { TimeOfDay } from './time';
import { VARIANT_CHANCE } from './variants';

export const SPAWN_ZOOM = 19;
export const SPAWN_PERIOD_MS = 20 * 60 * 1000;
export const SPAWN_CHANCE = 0.2;

export type SpawnSite = {
  id: string;
  lat: number;
  lng: number;
  /** When this critter appeared and when it will wander off. */
  startsAt: number;
  expiresAt: number;
  /** Two dice rolls for choosing the rarity tier and the species. */
  rolls: [number, number];
  /** An unusual colour variant (about 1 in 40). */
  variant: boolean;
};

export function spawnSitesNear(center: LatLng, radiusM: number, now: number): SpawnSite[] {
  const c = toTile(center, SPAWN_ZOOM);
  const cell = tileSizeM(center.lat, SPAWN_ZOOM);
  const n = Math.ceil(radiusM / cell) + 1;
  const cx = Math.floor(c.x);
  const cy = Math.floor(c.y);
  const sites: SpawnSite[] = [];
  for (let dy = -n; dy <= n; dy++) {
    for (let dx = -n; dx <= n; dx++) {
      const site = siteAt(cx + dx, cy + dy, now);
      if (site && distanceM(center, site) <= radiusM) sites.push(site);
    }
  }
  return sites;
}

export function siteAt(x: number, y: number, now: number): SpawnSite | null {
  const phase = hashUnit(`phase:${x}:${y}`);
  const window = Math.floor(now / SPAWN_PERIOD_MS + phase);
  const rng = mulberry32(hash32(`site:${x}:${y}:${window}`));
  if (rng() >= SPAWN_CHANCE) return null;
  const p = fromTile(x + 0.12 + 0.76 * rng(), y + 0.12 + 0.76 * rng(), SPAWN_ZOOM);
  return {
    id: `${x}.${y}.${window}`,
    lat: p.lat,
    lng: p.lng,
    startsAt: Math.round((window - phase) * SPAWN_PERIOD_MS),
    expiresAt: Math.round((window + 1 - phase) * SPAWN_PERIOD_MS),
    rolls: [rng(), rng()],
    // rolled last, so adding it didn't change which critters appear where
    variant: rng() < VARIANT_CHANCE,
  };
}

const TIER_WEIGHT: Record<Rarity, number> = {
  common: 0.62,
  uncommon: 0.26,
  rare: 0.09,
  elusive: 0.03,
};
const TIERS: Rarity[] = ['common', 'uncommon', 'rare', 'elusive'];

export function candidates(habitat: Habitat, tod: TimeOfDay): Species[] {
  return SPECIES.filter((s) => s.habitats.includes(habitat) && s.times.includes(tod));
}

/** Which species lives at a site, given its habitat and the time it appeared. */
export function pickSpecies(rolls: [number, number], habitat: Habitat, tod: TimeOfDay): Species | null {
  const pool = candidates(habitat, tod);
  if (!pool.length) return null;
  const tiers = TIERS.filter((t) => pool.some((s) => s.rarity === t));
  const total = tiers.reduce((sum, t) => sum + TIER_WEIGHT[t], 0);
  let r = rolls[0] * total;
  let tier = tiers[tiers.length - 1];
  for (const t of tiers) {
    r -= TIER_WEIGHT[t];
    if (r < 0) {
      tier = t;
      break;
    }
  }
  const inTier = pool.filter((s) => s.rarity === tier);
  return inTier[Math.floor(rolls[1] * inTier.length)];
}
