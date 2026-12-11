import type { ArtSpec } from './art';
import type { TimeOfDay } from './time';

export type Habitat = 'town' | 'meadow' | 'woodland' | 'waterside';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'elusive';

export type Species = {
  id: string;
  num: number;
  name: string;
  latin: string;
  rarity: Rarity;
  habitats: Habitat[];
  times: TimeOfDay[];
  /** Shown from the first sighting. */
  note: string;
  /** Unlocked once the species is fully studied. */
  study: string;
  art: ArtSpec;
  /** Optional path to your own drawing (e.g. 'art/teacup-snail.png' in /public). */
  image?: string;
};

export const HABITAT_LABEL: Record<Habitat, string> = {
  town: 'Town & gardens',
  meadow: 'Meadow & park',
  woodland: 'Woodland',
  waterside: 'Waterside',
};

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  elusive: 'Elusive',
};

/** Sightings needed to reach each journal stage. */
export const STAGE_AT: Record<Rarity, { painted: number; studied: number }> = {
  common: { painted: 3, studied: 8 },
  uncommon: { painted: 2, studied: 5 },
  rare: { painted: 2, studied: 3 },
  elusive: { painted: 1, studied: 2 },
};

const all = ['dawn', 'day', 'dusk', 'night'] as TimeOfDay[];

const LIST: Omit<Species, 'num'>[] = [
  // --- Town & gardens -------------------------------------------------------
  {
    id: 'teacup-snail', name: 'Teacup Snail', latin: 'Cochlea porcellana', rarity: 'common',
    habitats: ['town', 'meadow'], times: ['dawn', 'dusk', 'night'],
    note: 'Its shell is glazed like good china. Most often found on damp garden walls after rain.',
    study: 'Each shell carries a slightly different floral pattern. No two in my notes have matched.',
    art: { plan: 'snail', shell: 'china', c1: '#f3efe6', c2: '#5d84b8', c3: '#d6c1a0' },
  },
  {
    id: 'postbox-ladybird', name: 'Postbox Ladybird', latin: 'Coccinella cursoria', rarity: 'common',
    habitats: ['town', 'meadow'], times: ['day'],
    note: 'Bright pillar-box red with neat black spots. Likes sunny railings and windowsills.',
    study: 'Counted the spots on twenty of them: always seven, as if they were issued that way.',
    art: { plan: 'beetle', shape: 'round', pattern: 'spots', spots: 3, c1: '#d2412f', c2: '#2f2620', shine: true },
  },
  {
    id: 'lamplight-moth', name: 'Lamplight Moth', latin: 'Lucerna vespera', rarity: 'common',
    habitats: ['town'], times: ['dusk', 'night'],
    note: 'Cream wings dusted with amber. Gathers in slow circles under streetlamps.',
    study: 'If the lamp flickers, they all settle at once, as though someone said "hush".',
    art: { plan: 'moth', antenna: 'feather', c1: '#eadcb8', c2: '#e6cf9c', c3: '#a4855a', dots: '#c98a2e' },
  },
  {
    id: 'windowsill-caterpillar', name: 'Windowsill Caterpillar', latin: 'Eruca fenestralis', rarity: 'common',
    habitats: ['town'], times: ['dawn', 'day'],
    note: 'Leaf-green with white freckles. Spends its mornings inching along flower boxes.',
    study: 'It prefers geraniums, though it will settle for basil if no one is looking.',
    art: { plan: 'caterpillar', c1: '#8fb85a', c2: '#79a04a', c3: '#f7f3e3' },
  },
  {
    id: 'cobblestone-beetle', name: 'Cobblestone Beetle', latin: 'Lapidus vicinus', rarity: 'common',
    habitats: ['town'], times: ['day', 'dusk'],
    note: 'Mottled grey, exactly the colour of old paving. You notice it only when it moves.',
    study: 'Stays perfectly still when a shadow passes. I have stepped over hundreds without knowing.',
    art: { plan: 'beetle', shape: 'long', pattern: 'mottled', c1: '#9a958a', c2: '#6f6a60', c3: '#5b574f' },
  },
  {
    id: 'chimney-bee', name: 'Chimney Bee', latin: 'Bombus fumarius', rarity: 'uncommon',
    habitats: ['town'], times: ['day'],
    note: 'A sooty bumblebee with gold bands. Nests in warm brickwork.',
    study: 'Smells faintly of woodsmoke. Hums a full tone lower than its meadow cousins.',
    art: { plan: 'bee', c1: '#d9a640', c2: '#3a332c' },
  },
  {
    id: 'gaslight-firefly', name: 'Gaslight Firefly', latin: 'Lampyris urbana', rarity: 'rare',
    habitats: ['town', 'meadow'], times: ['night'],
    note: 'Glows a warm amber, like an old gas lamp. Seen in quiet back lanes.',
    study: 'Its glow pulses about once every four seconds, almost exactly the pace of a slow walk.',
    art: { plan: 'beetle', shape: 'long', c1: '#5b4a3a', c2: '#c4843c', c3: '#3e3229', glow: '#f2b84b' },
  },
  {
    id: 'clockface-moth', name: 'Clockface Moth', latin: 'Horologia nocturna', rarity: 'rare',
    habitats: ['town', 'woodland'], times: ['dusk', 'night'],
    note: 'Each forewing carries a pale ring marked like a clock dial.',
    study: 'The "hands" point differently on every moth. Local legend says they show the hour you were born.',
    art: { plan: 'moth', antenna: 'feather', c1: '#8d8aa6', c2: '#b7b3c9', c3: '#5a5670', clock: true },
  },
  {
    id: 'gilded-scarab', name: 'Gilded Scarab', latin: 'Scarabaeus auratus', rarity: 'elusive',
    habitats: ['town'], times: ['day', 'dusk'],
    note: 'A beetle that looks cast in old gold. Glimpsed near statues and fountains.',
    study: 'Polishes its shell on sun-warmed stone. Whoever spots one is said to find lost things.',
    art: { plan: 'beetle', shape: 'round', pattern: 'stripes', c1: '#d6a531', c2: '#a87a1e', c3: '#f2d27a', shine: true },
  },

  // --- Meadow & park --------------------------------------------------------
  {
    id: 'buttercup-beetle', name: 'Buttercup Beetle', latin: 'Chrysomela ranunculi', rarity: 'common',
    habitats: ['meadow'], times: ['day'],
    note: 'Glossy as a buttercup petal. Hold one under your chin to check if you like butter.',
    study: 'It reflects light so well that it warms other insects resting in its shine.',
    art: { plan: 'beetle', shape: 'round', c1: '#f0c43c', c2: '#8a6d24', shine: true },
  },
  {
    id: 'dandelion-bee', name: 'Dandelion Bee', latin: 'Bombus taraxaci', rarity: 'common',
    habitats: ['meadow', 'town'], times: ['day'],
    note: 'Fluffy and golden, it bumbles from dandelion to dandelion all afternoon.',
    study: 'Carries so much pollen it sometimes has to stop and rest mid-flight.',
    art: { plan: 'bee', c1: '#f2cb4a', c2: '#4a3b2a' },
  },
  {
    id: 'thimble-snail', name: 'Thimble Snail', latin: 'Cochlea digitalis', rarity: 'common',
    habitats: ['meadow', 'woodland'], times: ['dawn', 'dusk', 'night'],
    note: 'Small enough to sit inside a thimble. Honey-coloured stripes.',
    study: 'Climbs grass stems at dawn to drink dew, then slides down when the sun warms.',
    art: { plan: 'snail', shell: 'bands', small: true, c1: '#e8c27a', c2: '#a86b2c', c3: '#d4bf9a' },
  },
  {
    id: 'hayloft-moth', name: 'Hayloft Moth', latin: 'Phalaena foenaria', rarity: 'common',
    habitats: ['meadow'], times: ['dusk', 'night'],
    note: 'Straw-coloured wings with a faint darker band. Rises from long grass at dusk.',
    study: 'Its wings rustle softly. With patience you can hear a whole field of them.',
    art: { plan: 'moth', antenna: 'feather', c1: '#d8c18a', c2: '#cdb57c', c3: '#8c7448', band: '#a98a52' },
  },
  {
    id: 'meadow-blue', name: 'Meadow Blue', latin: 'Polyommatus pratensis', rarity: 'uncommon',
    habitats: ['meadow'], times: ['day'],
    note: 'A small butterfly the colour of a clear summer sky.',
    study: 'Rests with wings closed when clouds pass, opening them again the moment the sun returns.',
    art: { plan: 'moth', antenna: 'club', wing: 'butterfly', c1: '#7fa8d8', c2: '#9bbbe0', c3: '#4a4f62', dots: '#f6f1e2' },
  },
  {
    id: 'velvet-caterpillar', name: 'Velvet Caterpillar', latin: 'Eruca villosa', rarity: 'uncommon',
    habitats: ['meadow', 'woodland'], times: ['dawn', 'day'],
    note: 'Soft rust-coloured fuzz. Curls into a tidy ring if disturbed.',
    study: 'Its fuzz catches morning dew in tiny beads. Up close, it sparkles.',
    art: { plan: 'caterpillar', fuzzy: true, c1: '#c27a45', c2: '#8f5532', c3: '#e8b77c' },
  },
  {
    id: 'starlit-firefly', name: 'Starlit Firefly', latin: 'Lampyris stellata', rarity: 'uncommon',
    habitats: ['meadow', 'waterside'], times: ['night'],
    note: 'Gives off a cool green glow. On still nights they mirror the stars.',
    study: 'They blink in waves across a field, each one answering its neighbour.',
    art: { plan: 'beetle', shape: 'long', c1: '#4c5a46', c2: '#7d8f5a', c3: '#38412f', glow: '#bfe86a' },
  },
  {
    id: 'jewel-beetle', name: 'Jewel Beetle', latin: 'Buprestis gemmata', rarity: 'rare',
    habitats: ['meadow', 'woodland'], times: ['day'],
    note: 'Iridescent green fading to violet. Shimmers when you tilt your head.',
    study: 'The colour is not pigment at all, but light bending through tiny layers in the shell.',
    art: { plan: 'beetle', shape: 'long', pattern: 'stripes', c1: '#3f9a7a', c2: '#5b4b9a', c3: '#8e6fc4', shine: true },
  },
  {
    id: 'silver-admiral', name: 'Silver-spotted Admiral', latin: 'Limenitis argentea', rarity: 'elusive',
    habitats: ['meadow', 'woodland'], times: ['day'],
    note: 'Deep brown wings crossed by a white band and dotted with silver.',
    study: 'Glides for long stretches without a single wingbeat, like it is reading the breeze.',
    art: { plan: 'moth', antenna: 'club', wing: 'butterfly', c1: '#5a4636', c2: '#6b5442', c3: '#2f2620', band: '#f3eee0', dots: '#c9ccd2' },
  },

  // --- Woodland -------------------------------------------------------------
  {
    id: 'acorn-weevil', name: 'Acorn Weevil', latin: 'Curculio glandium', rarity: 'common',
    habitats: ['woodland'], times: ['day', 'dusk'],
    note: 'A round brown beetle with a long, elegant snout.',
    study: 'Uses its snout to drill a perfect hole in an acorn. The holes are surprisingly round.',
    art: { plan: 'beetle', shape: 'round', snout: true, pattern: 'mottled', c1: '#a07546', c2: '#7c5733', c3: '#8a6238' },
  },
  {
    id: 'moss-snail', name: 'Moss Snail', latin: 'Cochlea muscosa', rarity: 'common',
    habitats: ['woodland', 'waterside'], times: ['dawn', 'dusk', 'night'],
    note: 'Its green shell is often covered in real moss.',
    study: 'Moves so slowly that the moss on its back keeps growing on the journey.',
    art: { plan: 'snail', shell: 'bands', c1: '#8ca35c', c2: '#5f7a3a', c3: '#b9a78a' },
  },
  {
    id: 'inkcap', name: 'Shaggy Inkcap', latin: 'Coprinus atramentarius', rarity: 'common',
    habitats: ['woodland', 'meadow'], times: ['dawn', 'dusk'],
    note: 'A tall, shaggy mushroom whose edges melt into black ink.',
    study: 'Old naturalists wrote their notes with its ink. I tried it. It works, mostly.',
    art: { plan: 'mushroom', cap: 'bell', c1: '#ece6da', c2: '#2c2622', c3: '#f3ecdf' },
  },
  {
    id: 'fairy-ring-toadstool', name: 'Fairy-ring Toadstool', latin: 'Amanita choreae', rarity: 'uncommon',
    habitats: ['woodland', 'meadow'], times: ['dawn', 'day', 'dusk'],
    note: 'Red cap, white spots. Grows in rings that are best not stepped inside.',
    study: 'The ring grows a little wider each year. Some in old woods are wider than a house.',
    art: { plan: 'mushroom', cap: 'dome', spots: true, c1: '#cf4a36', c2: '#fbf5e6', c3: '#efe3c8' },
  },
  {
    id: 'owl-eye-moth', name: 'Owl-eye Moth', latin: 'Automeris strigis', rarity: 'uncommon',
    habitats: ['woodland'], times: ['dusk', 'night'],
    note: 'Opens its wings to reveal two staring "eyes", startling would-be predators.',
    study: 'Flashes the eyes only when touched. Otherwise it looks like an ordinary dead leaf.',
    art: { plan: 'moth', antenna: 'feather', eyespots: true, c1: '#a3825e', c2: '#b8956a', c3: '#6b5238', band: '#e9b44c' },
  },
  {
    id: 'fern-caterpillar', name: 'Fern Caterpillar', latin: 'Eruca filicis', rarity: 'common',
    habitats: ['woodland'], times: ['day'],
    note: 'Striped green with a little horn on its tail. Hides along fern fronds.',
    study: 'Its stripes line up exactly with fern veins. Remarkable camouflage.',
    art: { plan: 'caterpillar', horn: true, stripe: true, c1: '#6f9c4e', c2: '#5d8442', c3: '#cfe0a0' },
  },
  {
    id: 'antlered-beetle', name: 'Antlered Beetle', latin: 'Lucanus cervulus', rarity: 'rare',
    habitats: ['woodland'], times: ['dusk', 'night'],
    note: 'A large, glossy beetle with jaws shaped like a stag\'s antlers.',
    study: 'Males spar gently over fallen logs. Nobody gets hurt; it is mostly posturing.',
    art: { plan: 'beetle', shape: 'long', antlers: true, c1: '#5b3a2a', c2: '#3e2a20', shine: true },
  },
  {
    id: 'lantern-fungus', name: 'Lantern Fungus', latin: 'Mycena lucerna', rarity: 'rare',
    habitats: ['woodland'], times: ['night'],
    note: 'Tiny mushrooms that glow a soft green in the dark.',
    study: 'A patch of them is bright enough to read by, if you hold the page very close.',
    art: { plan: 'mushroom', cap: 'cluster', c1: '#cfe2a8', c3: '#eef0d8', glow: '#c6f07a' },
  },
  {
    id: 'moonpetal-moth', name: 'Moonpetal Moth', latin: 'Actias selenella', rarity: 'elusive',
    habitats: ['woodland', 'waterside'], times: ['night'],
    note: 'Pale green wings with long trailing tails. Appears only on the quietest nights.',
    study: 'Lives just a week as a moth and never eats. It exists only to be beautiful, and to find another.',
    art: { plan: 'moth', antenna: 'feather', tails: true, eyespots: true, c1: '#bfdcb4', c2: '#b3d4a6', c3: '#e8e4d0', band: '#e9d58a' },
  },

  // --- Waterside ------------------------------------------------------------
  {
    id: 'reed-dragonfly', name: 'Reed Dragonfly', latin: 'Aeshna arundinis', rarity: 'common',
    habitats: ['waterside'], times: ['day'],
    note: 'A bright blue dragonfly that patrols the same stretch of bank all day.',
    study: 'It can fly backwards. It does so mainly, I suspect, to show off.',
    art: { plan: 'dragonfly', c1: '#4a8fc2', c2: '#2e5f86', c3: '#d4e6ee' },
  },
  {
    id: 'riverstone-snail', name: 'Riverstone Snail', latin: 'Cochlea fluvialis', rarity: 'common',
    habitats: ['waterside'], times: all,
    note: 'Blue-grey and banded, easily mistaken for a smooth pebble.',
    study: 'Can seal itself shut and wait out a dry spell for weeks.',
    art: { plan: 'snail', shell: 'bands', c1: '#9fb0b8', c2: '#5e7480', c3: '#c3b8a6' },
  },
  {
    id: 'damselwisp', name: 'Damselwisp', latin: 'Calopteryx tenuis', rarity: 'common',
    habitats: ['waterside'], times: ['dawn', 'day'],
    note: 'A slender teal damselfly that folds its wings when it lands.',
    study: 'Pairs fly in heart-shaped loops over still water in early summer.',
    art: { plan: 'dragonfly', slender: true, c1: '#3fa59a', c2: '#2b6f69', c3: '#d8ece6' },
  },
  {
    id: 'lily-frog', name: 'Lily Frog', latin: 'Rana nymphaeae', rarity: 'uncommon',
    habitats: ['waterside'], times: ['day', 'dusk'],
    note: 'Spotted green and gold. Sits on lily pads as if it owns them.',
    study: 'Each frog keeps to its own pad and complains loudly if another tries to share.',
    art: { plan: 'frog', c1: '#7fae5a', c2: '#4f7d3a', c3: '#e6c04e' },
  },
  {
    id: 'ember-newt', name: 'Ember Newt', latin: 'Triturus ignis', rarity: 'uncommon',
    habitats: ['waterside', 'woodland'], times: ['dawn', 'dusk', 'night'],
    note: 'Dark as wet bark, with a row of glowing orange spots.',
    study: 'Spends winter under logs, returning to the same pond each spring.',
    art: { plan: 'newt', c1: '#4a4036', c2: '#e8782c', c3: '#c45f22' },
  },
  {
    id: 'emerald-dragonfly', name: 'Emerald Dragonfly', latin: 'Cordulia smaragdina', rarity: 'rare',
    habitats: ['waterside'], times: ['day', 'dusk'],
    note: 'Metallic green, with eyes like polished jade.',
    study: 'Hunts in the last golden hour, catching midges in the low sunlight.',
    art: { plan: 'dragonfly', c1: '#3d8a4e', c2: '#5fbf8a', c3: '#dde9cf' },
  },
  {
    id: 'moonfrog', name: 'Moonfrog', latin: 'Rana lunaris', rarity: 'rare',
    habitats: ['waterside'], times: ['dusk', 'night'],
    note: 'A pale, silvery frog. Its call sounds like a spoon tapping a glass.',
    study: 'Calls loudest on full-moon nights. On cloudy nights it barely makes a sound.',
    art: { plan: 'frog', c1: '#aebfc6', c2: '#7d93a0', c3: '#e9e3c8' },
  },
];

export const SPECIES: Species[] = LIST.map((s, i) => ({ ...s, num: i + 1 }));
export const SPECIES_BY_ID = new Map(SPECIES.map((s) => [s.id, s]));
