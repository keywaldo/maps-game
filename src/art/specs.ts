/** Art specs: the recipe each species gives for its drawing. */

/**
 * Mythical extras: any creature can have these. Colours default to
 * sensible choices (ivory horns, gold crowns and halos).
 */
export type Extras = {
  horns?: 'small' | 'curly' | 'antlers' | 'unicorn';
  hornColor?: string;
  crown?: boolean;
  halo?: boolean;
  /** Something growing out of its back (or head). */
  sprout?: 'leaf' | 'flower' | 'mushroom';
  sproutColor?: string;
  /** Colour of crystal shards growing from its back. */
  crystals?: string;
  /** Wings added to a creature that doesn't normally have them. */
  wings?: 'fairy' | 'feather' | 'bat';
  wingColor?: string;
  sparkles?: string;
};

export type Base = Extras & { c1: string; c2?: string; c3?: string; glow?: string };

export type BeetleArt = Base & {
  plan: 'beetle';
  shape?: 'round' | 'long';
  pattern?: 'spots' | 'stripes' | 'mottled' | 'plain';
  spots?: number;
  inkSpots?: boolean;
  snout?: boolean;
  antlers?: boolean;
  shine?: boolean;
};
export type MothArt = Base & {
  plan: 'moth';
  antenna: 'feather' | 'club';
  wing?: 'moth' | 'butterfly';
  eyespots?: boolean;
  tails?: boolean;
  band?: string;
  dots?: string;
  clock?: boolean;
};
export type SnailArt = Base & { plan: 'snail'; shell?: 'spiral' | 'bands' | 'china'; small?: boolean };
export type DragonflyArt = Base & { plan: 'dragonfly'; slender?: boolean };
export type CaterpillarArt = Base & { plan: 'caterpillar'; fuzzy?: boolean; horn?: boolean; stripe?: boolean };
export type BeeArt = Base & { plan: 'bee' };
export type MushroomArt = Base & { plan: 'mushroom'; cap: 'dome' | 'bell' | 'cluster'; spots?: boolean };
export type FrogArt = Base & { plan: 'frog' };
export type NewtArt = Base & { plan: 'newt' };

/** A little sprite with a face: the basis for most mythical creatures. */
export type BlobArt = Base & {
  plan: 'blob';
  shape?: 'round' | 'pear' | 'drop' | 'tall' | 'lumpy';
  eyes?: 1 | 2 | 3;
  mouth?: 'smile' | 'o' | 'fang' | 'none';
  feet?: boolean;
  arms?: boolean;
  ears?: 'cat' | 'round' | 'long' | 'leaf';
  /** Colour of a belly patch. */
  belly?: string;
  /** Colour of spots on the body. */
  spots?: string;
  /** Colour of blushing cheeks. */
  cheeks?: string;
  tail?: boolean;
};
export type SpiderArt = Base & {
  plan: 'spider';
  pattern?: 'cross' | 'chevrons' | 'spots' | 'plain';
  bigEyes?: boolean;
  fuzzy?: boolean;
};
export type CrabArt = Base & { plan: 'crab'; spots?: boolean; bigClaw?: boolean };
export type FishArt = Base & {
  plan: 'fish';
  fins?: 'short' | 'flowing';
  pattern?: 'stripes' | 'patches' | 'spots' | 'plain';
  whiskers?: boolean;
};
export type WormArt = Base & { plan: 'worm'; long?: boolean; stripes?: boolean };
export type JellyArt = Base & { plan: 'jelly'; face?: boolean; tentacles?: number };
export type FlowerArt = Base & {
  plan: 'flower';
  petals?: number;
  petal?: 'round' | 'pointed' | 'bell';
  face?: boolean;
  /** Walks about on its roots (mandrake-style). */
  legs?: boolean;
};

export type ArtSpec =
  | BeetleArt
  | MothArt
  | SnailArt
  | DragonflyArt
  | CaterpillarArt
  | BeeArt
  | MushroomArt
  | FrogArt
  | NewtArt
  | BlobArt
  | SpiderArt
  | CrabArt
  | FishArt
  | WormArt
  | JellyArt
  | FlowerArt;
