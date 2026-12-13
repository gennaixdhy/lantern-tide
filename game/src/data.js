// Lantern Tide data: species, fishing spots, gear tracks, baits and quests.
// Everything here is original to this game; the simulation in fishing.js reads it.

export const RARITY = [
  { name: 'Common', stars: 1, color: '#b8c7d9' },
  { name: 'Fine', stars: 2, color: '#7fe0b2' },
  { name: 'Rare', stars: 3, color: '#6fc3ff' },
  { name: 'Epic', stars: 4, color: '#c99aff' },
  { name: 'Legendary', stars: 5, color: '#ffd166' },
];

// shape: body proportions for the painter; pattern: stripes | spots | glow | plain
export const SPECIES = [
  { id: 'glass-minnow', name: 'Glass Minnow', rarity: 0, kg: [0.08, 0.4], coins: 6, fight: 0.35,
    body: '#cfe8ef', belly: '#f4fbff', fin: '#8fc7d9', pattern: 'plain', spots: [0, 1], times: [0, 1, 2, 3],
    note: 'Nearly see-through. The lantern light bends around it.' },
  { id: 'emberfin', name: 'Emberfin', rarity: 0, kg: [0.3, 1.4], coins: 11, fight: 0.5,
    body: '#e2703a', belly: '#ffd9a0', fin: '#b34a24', pattern: 'stripes', spots: [0, 2], times: [1, 2],
    note: 'Its fins smoulder orange at dusk, like coals that learned to swim.' },
  { id: 'mossback', name: 'Mossback', rarity: 0, kg: [0.8, 3.2], coins: 14, fight: 0.65,
    body: '#5d7d4a', belly: '#c9d6a8', fin: '#415c33', pattern: 'spots', spots: [1], times: [0, 1],
    note: 'Sleeps under the reeds with a garden growing on its back.' },
  { id: 'pearl-darter', name: 'Pearl Darter', rarity: 1, kg: [0.2, 0.9], coins: 24, fight: 0.7,
    body: '#e8e3f2', belly: '#ffffff', fin: '#b7a8e0', pattern: 'spots', spots: [0, 1, 2], times: [0, 3],
    note: 'Darts between moonbeams, leaving a string of tiny bubbles.' },
  { id: 'thorn-perch', name: 'Thorn Perch', rarity: 1, kg: [0.5, 2.1], coins: 28, fight: 0.85,
    body: '#c2a24d', belly: '#f0dfae', fin: '#8a6d2a', pattern: 'stripes', spots: [0, 1], times: [1, 2],
    note: 'Handle with care: the dorsal thorns remember every hand.' },
  { id: 'gloam-carp', name: 'Gloam Carp', rarity: 1, kg: [1.2, 5.5], coins: 34, fight: 0.9,
    body: '#7a6a9e', belly: '#cbbfe8', fin: '#574a78', pattern: 'plain', spots: [0, 2], times: [2, 3],
    note: 'Comes up only when the sky forgets which colour it was.' },
  { id: 'sunscale', name: 'Sunscale', rarity: 2, kg: [0.6, 2.6], coins: 58, fight: 1.05,
    body: '#f2b63c', belly: '#ffe9b0', fin: '#d98a1f', pattern: 'spots', spots: [0], times: [1],
    note: 'Every scale holds a little of the noon sun. Warm to the touch.' },
  { id: 'lantern-eel', name: 'Lantern Eel', rarity: 2, kg: [0.9, 3.8], coins: 66, fight: 1.15,
    body: '#2e6f6a', belly: '#a8e6d5', fin: '#1d4d49', pattern: 'glow', spots: [1, 2], times: [3],
    note: 'Carries its own lamp. Other fish follow it home at night.' },
  { id: 'moonwhisker', name: 'Moonwhisker Catfish', rarity: 2, kg: [2.0, 8.5], coins: 78, fight: 1.25,
    body: '#4a5d8a', belly: '#b9c8e8', fin: '#33436b', pattern: 'plain', spots: [1, 2], times: [2, 3],
    note: 'Its whiskers glow faintly and point at the moon, always.' },
  { id: 'aurora-trout', name: 'Aurora Trout', rarity: 3, kg: [1.0, 4.2], coins: 140, fight: 1.45,
    body: '#3fae8a', belly: '#d8fff0', fin: '#7a5fd0', pattern: 'glow', spots: [2], times: [3],
    note: 'Ribbons of green and violet run down its sides like sky-fire.' },
  { id: 'starbelly', name: 'Starbelly', rarity: 3, kg: [1.5, 6.0], coins: 165, fight: 1.55,
    body: '#2b3a6e', belly: '#8fa8e8', fin: '#1d2950', pattern: 'glow', spots: [0, 2], times: [3],
    note: 'A whole night sky, folded into one fish. Count the stars.' },
  { id: 'old-lantern', name: 'Old Lantern Leviathan', rarity: 4, kg: [9.0, 22.0], coins: 420, fight: 1.9,
    body: '#8a4a2b', belly: '#f2c894', fin: '#5f3018', pattern: 'glow', spots: [2], times: [2, 3],
    note: 'The pier lanterns were lit for it a hundred years ago. It still comes to look.' },
];

export const SPOTS = [
  { id: 'ember-pier', name: 'Ember Pier', unlock: 0, bite: 1.0, rare: 1.0,
    sky: ['#2b2a55', '#7a3b5e', '#e2703a'], water: ['#274b6e', '#12283f'], hill: '#33284f',
    blurb: 'Warm planks, warm fish. The market lanterns come on at dusk.' },
  { id: 'misty-reeds', name: 'Misty Reeds', unlock: 120, bite: 1.15, rare: 1.25,
    sky: ['#173a3a', '#2e6f63', '#a8d8b9'], water: ['#1d4d49', '#0c2a28'], hill: '#1c4038',
    blurb: 'Dawn mist and slow, heavy fish hiding in the green.' },
  { id: 'moonfall-cove', name: 'Moonfall Cove', unlock: 350, bite: 0.9, rare: 1.8,
    sky: ['#0b1030', '#232a5e', '#5a4a8a'], water: ['#1a2a5e', '#0a1230'], hill: '#171d42',
    blurb: 'Where the moon seems to fall in. Things glow down there.' },
];

// Times of day the clock cycles through; species activity keys off these indexes.
export const TIMES = [
  { name: 'Dawn', icon: '◐' },
  { name: 'Day', icon: '☀' },
  { name: 'Dusk', icon: '◑' },
  { name: 'Night', icon: '☾' },
];

export const GEAR = [
  { id: 'rod', name: 'Rod', icon: '🎣', max: 5, cost: [40, 90, 170, 300, 480],
    blurb: 'Longer casts, faster reeling, wider hook window.' },
  { id: 'line', name: 'Line', icon: '🧵', max: 5, cost: [35, 80, 150, 260, 420],
    blurb: 'Tension climbs slower and the safe zone widens.' },
  { id: 'lure', name: 'Lure', icon: '✨', max: 5, cost: [45, 100, 190, 330, 520],
    blurb: 'Fish bite sooner and rarer fish come to look.' },
  { id: 'lantern', name: 'Lantern', icon: '🏮', max: 5, cost: [30, 70, 140, 240, 400],
    blurb: 'At night, glowing fish gather under your light.' },
];

export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', cost: 0, bite: 1.0, rare: 1.0, blurb: 'Free. The minnows approve.' },
  { id: 'glowworm', name: 'Glowworm', cost: 8, bite: 1.35, rare: 1.3, blurb: 'Shines in the dark. Bites come fast.' },
  { id: 'ember-moth', name: 'Ember Moth', cost: 18, bite: 1.1, rare: 2.0, blurb: 'Rare fish cannot resist the warm wings.' },
];

export const QUESTS = [
  { id: 'q-catch3', text: 'Catch 3 fish', goal: 3, reward: 30, kind: 'catch' },
  { id: 'q-rare', text: 'Catch a Rare or better fish', goal: 1, reward: 60, kind: 'rare' },
  { id: 'q-earn', text: 'Earn 150 coins from catches', goal: 150, reward: 50, kind: 'earn' },
  { id: 'q-perfect', text: 'Land 2 perfect hooks', goal: 2, reward: 45, kind: 'perfect' },
  { id: 'q-heavy', text: 'Catch a fish over 4 kg', goal: 1, reward: 55, kind: 'heavy' },
  { id: 'q-night', text: 'Catch 2 fish at night', goal: 2, reward: 40, kind: 'night' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
