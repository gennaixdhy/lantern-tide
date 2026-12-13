// Deterministic screenshot staging: ?shot=cover|catch|log|shop puts the real
// game into a representative moment so its screenshots are honest renders
// of the game's own code, taken the same way every time.

import { speciesById } from './data.js';
import { WATER_Y } from './fishing.js';

function seedProgress(G) {
  G.coins = 214;
  G.level = 3;
  G.xp = 84;
  G.caught = 7;
  G.dayCaught = 5;
  G.dayCoins = 186;
  G.bestKg = 5.4;
  G.gear = { rod: 2, line: 1, lure: 2, lantern: 1 };
  G.bait = 1;
  G.baitStock = [Infinity, 4, 2];
  G.log = {
    'glass-minnow': { count: 3, bestKg: 0.34 },
    emberfin: { count: 2, bestKg: 1.18 },
    'thorn-perch': { count: 1, bestKg: 1.72 },
    'gloam-carp': { count: 1, bestKg: 5.4 },
  };
  G.recent = [
    { species: speciesById('gloam-carp'), kg: 5.4, coins: 61, when: 'Ember Pier' },
    { species: speciesById('emberfin'), kg: 1.18, coins: 17, when: 'Ember Pier' },
    { species: speciesById('thorn-perch'), kg: 1.72, coins: 39, when: 'Ember Pier' },
  ];
  if (G.quests[0]) G.quests[0].progress = Math.min(2, G.quests[0].goal);
}

export function applyShot(G, name) {
  G.t = 4.2;
  seedProgress(G);
  if (name === 'cover') {
    // The whole game in one frame: dusk water, bent rod, line, a big fish
    // leaping on the end of it, tension meter, catch counted, quests up.
    G.spot = 0;
    G.clock = 18.35;
    G.phase = 'fight';
    G.reeling = true;
    G.combo = 2;
    G.bobber = { x: 812, y: WATER_Y - 80, landed: true };
    G.fight = {
      species: speciesById('moonwhisker'),
      kg: 6.84,
      grade: 'PERFECT',
      progress: 64,
      tension: 57,
      stamina: 0.55,
      surgeT: 2.4,
      surging: 0,
      telegraph: 0,
      fishX: 812,
      fishY: WATER_Y + 30,
      dir: -1,
      leap: 0.62,
      tickT: 0,
      strainT: 0,
    };
    G.message = 'Hold to reel — keep the tension in the green, release through its surges.';
    G.floaters.push({ x: 688, y: WATER_Y - 196, text: 'PERFECT HOOK!', color: '#ffd166', size: 34, life: 0.2, ttl: 2 });
    for (let i = 0; i < 30; i++) {
      G.particles.push({
        x: 812 + (G.rand() - 0.5) * 130, y: WATER_Y - G.rand() * 60,
        vx: (G.rand() - 0.5) * 160, vy: -60 - G.rand() * 180,
        life: G.rand() * 0.3, ttl: 0.9, size: 2 + G.rand() * 3.4,
        color: G.rand() < 0.4 ? '#ffffff' : '#a8dcff', grav: 620,
      });
    }
    G.ripples.push({ x: 812, y: WATER_Y + 6, r: 44, life: 0.3, ttl: 1.4 });
  } else if (name === 'catch') {
    G.spot = 2;
    G.spotSeen2 = true;
    G.clock = 21.7;
    G.phase = 'catch';
    G.caught = 12;
    G.dayCaught = 8;
    G.dayCoins = 342;
    G.coins = 388;
    G.lastCatch = {
      species: speciesById('aurora-trout'),
      kg: 3.26, coins: 196, xp: 34, isNew: true, isRecord: true, grade: 'PERFECT',
    };
    G.log['aurora-trout'] = { count: 1, bestKg: 3.26 };
    G.log['lantern-eel'] = { count: 2, bestKg: 2.9 };
    G.log['pearl-darter'] = { count: 2, bestKg: 0.71 };
    G.message = 'Aurora Trout landed! Click or press Space to cast again.';
  } else if (name === 'log') {
    G.spot = 1;
    G.spotSeen1 = true;
    G.clock = 6.4;
    G.phase = 'aim';
    G.panel = 'log';
    G.caught = 23;
    G.dayCaught = 9;
    G.dayCoins = 418;
    G.coins = 512;
    G.bestKg = 7.9;
    G.log = {
      'glass-minnow': { count: 6, bestKg: 0.38 },
      emberfin: { count: 4, bestKg: 1.31 },
      mossback: { count: 3, bestKg: 2.86 },
      'pearl-darter': { count: 2, bestKg: 0.82 },
      'thorn-perch': { count: 2, bestKg: 1.94 },
      'gloam-carp': { count: 2, bestKg: 5.4 },
      sunscale: { count: 1, bestKg: 2.2 },
      'lantern-eel': { count: 1, bestKg: 2.9 },
      moonwhisker: { count: 1, bestKg: 7.9 },
      starbelly: { count: 1, bestKg: 4.6 },
    };
    G.recent = [
      { species: speciesById('starbelly'), kg: 4.6, coins: 228, when: 'Moonfall Cove' },
      { species: speciesById('moonwhisker'), kg: 7.9, coins: 104, when: 'Misty Reeds' },
      { species: speciesById('sunscale'), kg: 2.2, coins: 74, when: 'Ember Pier' },
    ];
  } else if (name === 'shop') {
    G.spot = 0;
    G.clock = 18.1;
    G.phase = 'aim';
    G.panel = 'shop';
    G.coins = 326;
    G.gear = { rod: 2, line: 2, lure: 1, lantern: 3 };
  } else if (name === 'spots') {
    G.clock = 18.6;
    G.phase = 'aim';
    G.panel = 'spots';
    G.coins = 428;
    G.spotSeen1 = true;
  }
  return G;
}
