// CHAINFIN data — every count printed on screen is generated from these tables.
// 24 base species x 6 patterns x 4 depth bands = 576 recorded variants.
// 8 bait bases x 5 scents = 40 baits. 12 predator species x 3 hunting styles = 36 predators.

export const PATTERNS = [
  { name: 'Plain', mult: 1.0, mark: 'none' },
  { name: 'Striped', mult: 1.3, mark: 'stripes' },
  { name: 'Spotted', mult: 1.5, mark: 'spots' },
  { name: 'Banded', mult: 1.8, mark: 'bands' },
  { name: 'Gilded', mult: 2.4, mark: 'gild' },
  { name: 'Iridescent', mult: 3.2, mark: 'rainbow' },
];

export const DEPTHS = [
  { name: 'Shallows', mult: 1.0, snap: 0 },
  { name: 'Reef', mult: 1.4, snap: 2 },
  { name: 'Channel', mult: 1.9, snap: 5 },
  { name: 'Abyss Edge', mult: 2.7, snap: 9 },
];

// [name, base value, hue, body length factor, depth affinity 0..3]
const SPECIES_RAW = [
  ['Sun Minnow', 6, 45, 0.55, 0], ['Glass Tetra', 8, 190, 0.5, 0], ['Coral Damsel', 10, 205, 0.6, 1],
  ['Ember Barb', 11, 18, 0.62, 0], ['Mint Rasbora', 9, 150, 0.58, 0], ['Velvet Angelfish', 16, 265, 0.8, 1],
  ['Honey Gourami', 14, 38, 0.78, 0], ['Cobalt Chromis', 15, 222, 0.66, 1], ['Peach Anthias', 17, 12, 0.7, 1],
  ['Jade Wrasse', 19, 160, 0.9, 1], ['Copper Drum', 21, 28, 0.95, 2], ['Silver Mullet', 18, 200, 1.0, 1],
  ['Lantern Tetra', 23, 52, 0.64, 2], ['Violet Dottyback', 25, 285, 0.72, 1], ['Scarlet Hawkfish', 27, 4, 0.82, 1],
  ['Brass Bream', 29, 42, 1.05, 2], ['Teal Parrotfish', 33, 178, 1.12, 1], ['Indigo Surgeon', 36, 245, 1.08, 2],
  ['Rose Grouper', 42, 340, 1.25, 2], ['Amber Jack', 48, 34, 1.3, 2], ['Moon Opah', 58, 215, 1.2, 3],
  ['Abyss Lanternfish', 66, 258, 0.9, 3], ['Crystal Coelacanth', 84, 198, 1.45, 3], ['Aurora Koi', 96, 320, 1.35, 3],
];
export const SPECIES = SPECIES_RAW.map(([name, value, hue, len, depth], i) => ({ id: i, name, value, hue, len, depth }));

export const ZONES = [
  { name: 'Sunny Shallows', depth: 0, quota: 4, hue: 195 },
  { name: 'Palm Lagoon', depth: 0, quota: 4, hue: 185 },
  { name: 'Coral Steps', depth: 1, quota: 5, hue: 200 },
  { name: 'Turtle Reef', depth: 1, quota: 5, hue: 175 },
  { name: 'Kelp Cathedral', depth: 1, quota: 5, hue: 155 },
  { name: 'Brass Channel', depth: 2, quota: 6, hue: 210 },
  { name: 'Wreck Garden', depth: 2, quota: 6, hue: 190 },
  { name: 'Storm Mouth', depth: 2, quota: 6, hue: 225 },
  { name: 'Violet Deep', depth: 2, quota: 7, hue: 255 },
  { name: 'Abyss Shelf', depth: 3, quota: 7, hue: 240 },
  { name: 'Crystal Trench', depth: 3, quota: 7, hue: 215 },
  { name: 'Aurora Hollow', depth: 3, quota: 8, hue: 285 },
];

const BAIT_BASES = [
  ['Bread Ball', 0, 0, 0], ['Worm Cluster', 1, 0, 0], ['Shrimp Tail', 2, 1, 0], ['Glow Grub', 3, 1, 1],
  ['Silver Spoon', 4, 2, 0], ['Crab Paste', 3, 0, 2], ['Pearl Jig', 5, 2, 1], ['Aurora Fly', 6, 3, 2],
];
const BAIT_SCENTS = [
  ['Plain', 0, 0], ['Honey', 1, 1], ['Anise', 2, 1], ['Garlic', 3, 2], ['Starfruit', 5, 3],
];
// cost, attraction (rarer fish), chain luck (snap reduction)
export const BAITS = [];
for (const [b, bc, ba, bs] of BAIT_BASES) for (const [s, sc, sa] of BAIT_SCENTS) {
  BAITS.push({ name: `${s} ${b}`, cost: (bc + sc) * 2, attract: ba + sa, steady: bs });
}

export const COUNTERS = {
  flash: { tool: 'FLASH LURE', verb: 'blind it', cost: 14, text: 'flash lure blinds it — it flees' },
  chum: { tool: 'CHUM TOSS', verb: 'feed it elsewhere', cost: 18, text: 'chum toss draws it off your catch' },
  slack: { tool: 'SLACK LINE', verb: 'drop the scent trail', cost: 9, text: 'slack line breaks its scent trail' },
  jerk: { tool: 'SHARP JERK', verb: 'startle it', cost: 9, text: 'a sharp jerk startles it away' },
};

const PREDATOR_RAW = [
  ['Reef Pike', 95, 'jerk'], ['Barracuda', 200, 'flash'], ['Moray Eel', 130, 'slack'],
  ['Tiger Shark', 30, 'chum'], ['Needle Gar', 160, 'flash'], ['Stonefish', 70, 'slack'],
  ['Bluefin Hunter', 215, 'jerk'], ['Sawfish', 185, 'chum'], ['Viperfish', 275, 'flash'],
  ['Gulper Eel', 300, 'slack'], ['Mako Shark', 205, 'chum'], ['Aurora Leviathan', 320, 'jerk'],
];
const STYLES = [
  { name: 'Stalker', dist: 3, appetite: 1 },
  { name: 'Ambusher', dist: 2, appetite: 1 },
  { name: 'Glutton', dist: 3, appetite: 2 },
];
export const PREDATORS = [];
for (const [name, hue, counter] of PREDATOR_RAW) for (const st of STYLES) {
  PREDATORS.push({ name: `${st.name} ${name}`, species: name, hue, counter, dist: st.dist, appetite: st.appetite });
}

export const COUNTS = {
  variants: SPECIES.length * PATTERNS.length * DEPTHS.length, // 576
  zones: ZONES.length, baits: BAITS.length, predators: PREDATORS.length,
  species: SPECIES.length, patterns: PATTERNS.length, depths: DEPTHS.length,
};
export const FOOTER = `${COUNTS.variants} VARIANTS · ${COUNTS.zones} ZONES · ${COUNTS.baits} BAITS · ${COUNTS.predators} PREDATORS · ${COUNTS.species} SPECIES × ${COUNTS.patterns} PATTERNS × ${COUNTS.depths} DEPTHS`;
export const MECHANIC = 'Predators hunt the fish on your hook — reel now, or hold for the chain';
