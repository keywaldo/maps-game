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
  /** A creature of folklore rather than field guides. */
  mythical?: boolean;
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

  // --- Curious creatures ----------------------------------------------------
  {
    id: 'pebble-crab', name: 'Pebble Crab', latin: 'Cancer lapillus', rarity: 'common',
    habitats: ['waterside'], times: ['dawn', 'day', 'dusk'],
    note: 'Speckled grey, exactly like a river stone. You only notice it when the stone walks off.',
    study: 'It collects tiny pebbles and arranges them by colour outside its burrow.',
    art: { plan: 'crab', c1: '#a99a86', c2: '#b8aa94', c3: '#7d705f', spots: true },
  },
  {
    id: 'teacup-spider', name: 'Teacup Spider', latin: 'Aranea ocellata', rarity: 'common',
    habitats: ['town'], times: ['dusk', 'night'],
    note: 'Small, round and enormously wide-eyed. Lives in the corners of sheds and porches.',
    study: 'Will watch you for as long as you watch it. I have never once won.',
    art: { plan: 'spider', c1: '#7a5a44', c3: '#e9dcc0', pattern: 'spots', bigEyes: true },
  },
  {
    id: 'velvet-orb-weaver', name: 'Velvet Orb-weaver', latin: 'Araneus holosericus', rarity: 'uncommon',
    habitats: ['woodland', 'meadow'], times: ['dawn', 'dusk', 'night'],
    note: 'A plush, ginger spider with a pale cross on its back. Its webs catch the dew at dawn.',
    study: 'Rebuilds its web every evening and eats the old one, so nothing goes to waste.',
    art: { plan: 'spider', c1: '#b0763f', c2: '#8f5d30', c3: '#f0e2c2', pattern: 'cross', fuzzy: true },
  },
  {
    id: 'whiskered-gudgeon', name: 'Whiskered Gudgeon', latin: 'Gobio barbatus', rarity: 'common',
    habitats: ['waterside'], times: ['dawn', 'day', 'dusk'],
    note: 'A freckled little fish with a fine moustache. Noses about in the shallows.',
    study: 'Seems to taste with its whiskers. It will politely inspect a dipped finger.',
    art: { plan: 'fish', c1: '#a8a37a', c2: '#c3bd92', c3: '#6d6a4c', pattern: 'spots', whiskers: true },
  },
  {
    id: 'lantern-koi', name: 'Lantern Koi', latin: 'Cyprinus laternarius', rarity: 'uncommon',
    habitats: ['waterside', 'town'], times: ['day', 'dusk'],
    note: 'Ivory with tangerine patches and long, trailing fins. Found in ornamental ponds.',
    study: 'Each patch pattern is unique. Old keepers name them, and they answer, slowly.',
    art: { plan: 'fish', c1: '#f3e8d6', c2: '#f2b07c', c3: '#e0703a', pattern: 'patches', fins: 'flowing' },
  },
  {
    id: 'bookworm', name: 'Bookworm', latin: 'Vermis bibliophilus', rarity: 'common',
    habitats: ['town'], times: ['day', 'dusk'],
    note: 'A pinkish worm with an inky stripe. Found near libraries, bookshops and recycling bins.',
    study: 'Tunnels only through the dull chapters. The good bits are always left intact.',
    art: { plan: 'worm', c1: '#d9a6a0', c2: '#c48a84', c3: '#5b4a5e', stripes: true },
  },
  {
    id: 'glowworm', name: 'Glowworm', latin: 'Lampyris vermicula', rarity: 'uncommon',
    habitats: ['woodland', 'meadow'], times: ['night'],
    note: 'Its tail glows a soft green, like a lantern left on a path.',
    study: 'Two glowworms within sight of each other will dim and brighten in turn, as if talking.',
    art: { plan: 'worm', c1: '#b9a77a', c2: '#a29066', long: true, glow: '#c8f07a' },
  },
  {
    id: 'bluebell-bonnet', name: 'Bluebell Bonnet', latin: 'Campanula pudica', rarity: 'common',
    habitats: ['woodland'], times: ['dawn', 'day'],
    note: 'A bluebell that turns its face away when looked at. Shy, but not unfriendly.',
    study: 'If you sit very still for long enough, it peeks out from under its bonnet.',
    mythical: true,
    art: { plan: 'flower', c1: '#7f8fd6', petal: 'bell', face: true },
  },
  {
    id: 'gossip-daisy', name: 'Gossip Daisy', latin: 'Bellis garrula', rarity: 'common',
    habitats: ['meadow', 'town'], times: ['day'],
    note: 'Grows in chattering clumps on lawns and verges. Goes quiet the moment you arrive.',
    study: 'Repeats things. I heard my own whistle, from a daisy, two days later.',
    mythical: true,
    art: { plan: 'flower', c1: '#fbf6ea', c3: '#f0c24a', petals: 9, face: true },
  },
  {
    id: 'puddle-sprite', name: 'Puddle Sprite', latin: 'Nympha lacunae', rarity: 'common',
    habitats: ['waterside', 'town'], times: ['dawn', 'day', 'dusk'],
    note: 'A raindrop-shaped sprite that lives in puddles. Appears after rain and dries up by evening.',
    study: 'Bigger puddles make bigger sprites. The one in the car park was the size of a cat.',
    mythical: true,
    art: { plan: 'blob', shape: 'drop', c1: '#9cc9dc', belly: '#cfe6ee', cheeks: '#e8a7a0', feet: true },
  },
  {
    id: 'toadstool-hob', name: 'Toadstool Hob', latin: 'Hobbus fungicola', rarity: 'common',
    habitats: ['woodland'], times: ['dawn', 'dusk', 'night'],
    note: 'A stout little hob wearing a toadstool for a hat. Or growing one. Hard to say.',
    study: 'Lifts its hat to greet you. There is a second, smaller toadstool underneath.',
    mythical: true,
    art: { plan: 'blob', shape: 'tall', c1: '#c9a27a', ears: 'round', sprout: 'mushroom', feet: true, arms: true, cheeks: '#e19b8a' },
  },
  {
    id: 'moss-gremlin', name: 'Moss Gremlin', latin: 'Gremlinus muscosus', rarity: 'uncommon',
    habitats: ['woodland', 'town'], times: ['dusk', 'night'],
    note: 'Lumpy, mossy and grinning. Hides on old walls and pretends to be a cushion of moss.',
    study: 'It is responsible for most missing gloves. It keeps them, but only the left ones.',
    mythical: true,
    art: { plan: 'blob', shape: 'lumpy', c1: '#7f9a5a', spots: '#5f7a42', ears: 'leaf', mouth: 'fang', feet: true, arms: true },
  },
  {
    id: 'zephyr-toad', name: 'Zephyr Toad', latin: 'Bufo zephyrius', rarity: 'uncommon',
    habitats: ['meadow', 'waterside'], times: ['day', 'dusk'],
    note: 'A toad with glassy little wings. Flies badly and lands worse, but seems happy.',
    study: 'Can only fly downhill. Climbs back up on foot, looking quite determined.',
    mythical: true,
    art: { plan: 'frog', c1: '#9fbf8a', c2: '#7c9b68', c3: '#ece3c4', wings: 'fairy' },
  },
  {
    id: 'ram-horned-weevil', name: 'Ram-horned Weevil', latin: 'Curculio arietinus', rarity: 'uncommon',
    habitats: ['meadow'], times: ['day'],
    note: 'A weevil with a pair of curled horns. Butts heads with dandelion stems.',
    study: 'Every spring the males hold small, polite contests. Nobody seems to win.',
    mythical: true,
    art: { plan: 'beetle', shape: 'long', snout: true, pattern: 'mottled', c1: '#8a6d4c', c2: '#5e4a34', horns: 'curly' },
  },
  {
    id: 'forest-bogle', name: 'Forest Bogle', latin: 'Boglus cervinus', rarity: 'uncommon',
    habitats: ['woodland'], times: ['dawn', 'dusk'],
    note: 'Tall and shy, with a fine pair of antlers. Glimpsed between trees at the edges of the day.',
    study: 'Sheds its antlers each winter. I found one once: no longer than my thumb.',
    mythical: true,
    art: { plan: 'blob', shape: 'pear', c1: '#a07a58', belly: '#d9c29e', horns: 'antlers', feet: true, mouth: 'none' },
  },
  {
    id: 'lantern-imp', name: 'Lantern Imp', latin: 'Impus lucifer', rarity: 'rare',
    habitats: ['town'], times: ['dusk', 'night'],
    note: 'A small, warm-glowing imp with stubby horns. Sits on top of streetlamps to keep warm.',
    study: 'Lamps it has sat on stay lit a little after they are switched off.',
    mythical: true,
    art: { plan: 'blob', c1: '#d9774a', belly: '#f0b27a', horns: 'small', mouth: 'fang', tail: true, feet: true, glow: '#ffcf6b' },
  },
  {
    id: 'mandrake', name: 'Wandering Mandrake', latin: 'Mandragora ambulans', rarity: 'rare',
    habitats: ['woodland', 'meadow'], times: ['night'],
    note: 'A purple flower on a stumpy root that walks. Replants itself somewhere new each night.',
    study: 'It hums when pulled up. Not a scream at all, more of a contented tune. Put it back.',
    mythical: true,
    art: { plan: 'flower', c1: '#9b6fb0', petals: 5, petal: 'pointed', legs: true },
  },
  {
    id: 'thistledown-cherub', name: 'Thistledown Cherub', latin: 'Pappus angelicus', rarity: 'rare',
    habitats: ['meadow'], times: ['day'],
    note: 'A fluffy white sprite with feathered wings. Drifts across meadows on warm afternoons.',
    study: 'Weighs nothing at all. It landed on my notebook and the page did not bend.',
    mythical: true,
    art: { plan: 'blob', c1: '#f4efe4', cheeks: '#eeb2b2', wings: 'feather', arms: true, mouth: 'o' },
  },
  {
    id: 'moon-jelly', name: 'Pond Moon-jelly', latin: 'Aurelia stagnalis', rarity: 'rare',
    habitats: ['waterside'], times: ['night'],
    note: 'A pale jellyfish that floats in the air above still ponds on clear nights.',
    study: 'Its reflection in the pond is not always facing the same way as it is.',
    mythical: true,
    art: { plan: 'jelly', c1: '#cfd8f0', c2: '#a9b6e0', c3: '#e9a6c0', face: true, glow: '#bcd4ff' },
  },
  {
    id: 'unicorn-snail', name: 'Unicorn Snail', latin: 'Helix monoceros', rarity: 'rare',
    habitats: ['meadow', 'woodland'], times: ['dawn', 'dusk'],
    note: 'A rose-shelled snail with a single spiral horn. Leaves a faintly glittering trail.',
    study: 'Flowers along its trail bloom a day early. I have checked this twice.',
    mythical: true,
    art: { plan: 'snail', shell: 'spiral', c1: '#e9d6c8', c2: '#e6bfd2', c3: '#b58aa0', horns: 'unicorn', hornColor: '#f0d48a', sparkles: '#e9b6cf' },
  },
  {
    id: 'crystalback-beetle', name: 'Crystalback Beetle', latin: 'Carabus crystallinus', rarity: 'rare',
    habitats: ['woodland'], times: ['dusk', 'night'],
    note: 'A dark beetle with pale blue crystals growing from its back. They hum faintly.',
    study: 'The crystals grow a little every full moon. Old ones can barely walk for them.',
    mythical: true,
    art: { plan: 'beetle', shape: 'round', pattern: 'plain', c1: '#3e4a66', c2: '#2a3247', crystals: '#9fd3e6', shine: true },
  },
  {
    id: 'beetle-royale', name: 'Beetle Royale', latin: 'Scarabaeus regalis', rarity: 'elusive',
    habitats: ['meadow', 'town'], times: ['day'],
    note: 'A violet beetle wearing a tiny gold crown. Other beetles step aside for it.',
    study: 'Holds court on the tallest flower in a park. Bees seem to bring it pollen.',
    mythical: true,
    art: { plan: 'beetle', shape: 'round', pattern: 'spots', spots: 2, c1: '#6a4a9c', c2: '#4a3570', shine: true, crown: true },
  },
  {
    id: 'halo-moth', name: 'Halo Moth', latin: 'Phalaena aureolata', rarity: 'elusive',
    habitats: ['meadow', 'woodland'], times: ['dawn'],
    note: 'A white moth with a ring of light above its head. Seen only in the first light of morning.',
    study: 'Rests on sleeping things. Anything it settles on wakes in a good mood.',
    mythical: true,
    art: { plan: 'moth', antenna: 'feather', wing: 'butterfly', c1: '#f6f1e6', c2: '#efe4cc', c3: '#c9b48a', halo: true, sparkles: '#f3d77a' },
  },
  {
    id: 'pocket-dragon', name: 'Pocket Dragon', latin: 'Draco minimus', rarity: 'elusive',
    habitats: ['woodland', 'town'], times: ['dusk', 'night'],
    note: 'A dragon small enough to fit in a coat pocket, with leathery wings and little horns.',
    study: 'Breathes tiny smoke rings when content. Hoards bottle caps, buttons and keys.',
    mythical: true,
    art: { plan: 'newt', c1: '#b8483a', c2: '#e8a24c', c3: '#8e3329', wings: 'bat', wingColor: '#7c4a52', horns: 'small' },
  },
];

export const SPECIES: Species[] = LIST.map((s, i) => ({ ...s, num: i + 1 }));
export const SPECIES_BY_ID = new Map(SPECIES.map((s) => [s.id, s]));
