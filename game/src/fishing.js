// Lantern Tide simulation: casting, reading the bite, the tension fight,
// catches, quests, the day clock and the shop economy. Rendering lives elsewhere.

import { SPECIES, SPOTS, GEAR, BAITS, QUESTS, RARITY } from './data.js';
import { sfx } from './audio.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 438;
export const ANGLER = { x: 218, y: 408 };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function timeIndex(clock) {
  if (clock >= 5 && clock < 8) return 0; // dawn
  if (clock >= 8 && clock < 17) return 1; // day
  if (clock >= 17 && clock < 20) return 2; // dusk
  return 3; // night
}

export function createGame(seed = 7) {
  const rand = mulberry32(seed);
  const G = {
    rand,
    phase: 'aim', // aim | charge | flying | waiting | bite | fight | catch | panel
    panel: null, // log | shop | spots
    paused: false,
    t: 0,
    clock: 17.6,
    day: 1,
    spot: 0,
    aimX: 820,
    power: 0,
    powerDir: 1,
    bobber: { x: 330, y: 300, vx: 0, vy: 0, landed: false },
    wait: null,
    fight: null,
    lastCatch: null,
    message: 'Hold to charge your cast — release to throw the line.',
    messageT: 0,
    coins: 60,
    xp: 0,
    level: 1,
    caught: 0,
    dayCaught: 0,
    dayCoins: 0,
    bestKg: 0,
    gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
    bait: 0,
    baitStock: [Infinity, 3, 1],
    log: {}, // speciesId -> { count, bestKg }
    recent: [], // last catches for the log panel
    quests: [],
    questDone: [],
    shadows: [],
    particles: [],
    ripples: [],
    floaters: [],
    reeling: false,
    combo: 0,
    shake: 0,
    flash: 0,
  };
  rollQuests(G);
  for (let i = 0; i < 7; i++) G.shadows.push(newShadow(G, true));
  return G;
}

function rollQuests(G) {
  const pool = [...QUESTS];
  G.quests = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const q = pool.splice(Math.floor(G.rand() * pool.length), 1)[0];
    G.quests.push({ ...q, progress: 0 });
  }
  G.questDone = [];
}

function newShadow(G, anywhere = false) {
  const species = pickSpecies(G, true);
  const size = 0.5 + G.rand() * 0.9 + species.rarity * 0.12;
  return {
    species,
    size,
    x: anywhere ? 420 + G.rand() * 780 : (G.rand() < 0.5 ? 400 : 1240),
    y: WATER_Y + 46 + G.rand() * 190,
    vx: (G.rand() < 0.5 ? -1 : 1) * (14 + G.rand() * 30),
    phase: G.rand() * Math.PI * 2,
    curious: 0,
  };
}

// Weighted species pick: spot pool, time of day, bait and lure all bend the odds.
export function pickSpecies(G, ambient = false) {
  const spot = SPOTS[G.spot];
  const ti = timeIndex(G.clock);
  const bait = BAITS[G.bait];
  let total = 0;
  const weights = SPECIES.map((s) => {
    if (!s.spots.includes(G.spot)) return 0;
    let w = [46, 30, 16, 6, 1.6][s.rarity];
    if (s.times.includes(ti)) w *= 2.4; else w *= 0.35;
    if (s.rarity >= 2) w *= spot.rare * (ambient ? 1 : bait.rare) * (1 + G.gear.lure * 0.22);
    if (ti === 3 && s.pattern === 'glow') w *= 1 + G.gear.lantern * 0.45;
    total += w;
    return w;
  });
  let roll = G.rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function say(G, text) {
  G.message = text;
  G.messageT = 0;
}

function floater(G, x, y, text, color = '#ffe9b0', size = 26) {
  G.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.6 });
}

function splash(G, x, y, n = 26, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (G.rand() - 0.5) * 1.7;
    const v = (90 + G.rand() * 220) * power;
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0, ttl: 0.55 + G.rand() * 0.5, size: 2 + G.rand() * 3.5,
      color: G.rand() < 0.4 ? '#ffffff' : '#a8dcff', grav: 620,
    });
  }
  G.ripples.push({ x, y: WATER_Y + 4, r: 6, life: 0, ttl: 1.4 });
}

export function rodTip(G) {
  const bend = G.phase === 'fight' && G.fight ? G.fight.tension / 100 : G.phase === 'charge' ? G.power * 0.35 : 0.08;
  return { x: ANGLER.x + 118 - bend * 34, y: ANGLER.y - 148 + bend * 52 };
}

export function startCharge(G) {
  if (G.phase !== 'aim') return;
  G.phase = 'charge';
  G.power = 0;
  G.powerDir = 1;
}

export function releaseCast(G) {
  if (G.phase !== 'charge') return;
  const tip = rodTip(G);
  const reach = 0.55 + G.power * 0.75 + G.gear.rod * 0.05;
  const targetX = Math.min(1210, Math.max(430, tip.x + (G.aimX - tip.x) * reach + 120 * G.power));
  const flight = 0.85 + G.power * 0.45;
  G.bobber = {
    x: tip.x, y: tip.y, landed: false,
    vx: (targetX - tip.x) / flight,
    vy: (WATER_Y - tip.y) / flight - 0.5 * 900 * flight,
    targetX,
  };
  G.phase = 'flying';
  sfx.cast();
  say(G, 'The lure sails out over the water…');
}

function landBobber(G) {
  G.bobber.y = WATER_Y;
  G.bobber.landed = true;
  const depth = (G.bobber.x - 430) / 780; // farther cast, deeper water, better fish
  const spot = SPOTS[G.spot];
  const bait = BAITS[G.bait];
  const base = 3.6 - depth * 1.1;
  const waitSecs = Math.max(1.1, base / (spot.bite * bait.bite * (1 + G.gear.lure * 0.14)) * (0.7 + G.rand() * 0.8));
  G.wait = {
    t: 0,
    biteAt: waitSecs,
    nibbles: 1 + Math.floor(G.rand() * 3),
    nibbleAt: waitSecs * (0.35 + G.rand() * 0.3),
    species: null,
    depth,
  };
  G.phase = 'waiting';
  splash(G, G.bobber.x, WATER_Y, 20, 0.8);
  sfx.splash();
  say(G, 'Watch the shadows. A nibble is not a bite — wait for the !');
}

export function hookAttempt(G) {
  if (G.phase === 'bite' && G.wait) {
    const window = 0.95 + G.gear.rod * 0.09;
    const used = G.wait.biteT / window;
    const grade = used < 0.38 ? 'PERFECT' : used < 0.75 ? 'Good' : 'Late';
    startFight(G, grade);
    return;
  }
  if (G.phase === 'waiting' && G.wait) {
    // Twitching the lure: draws shadows closer and hurries the bite a little,
    // but twitch during a nibble and the fish spooks.
    if (G.wait.nibbling) {
      G.wait.biteAt += 1.6;
      G.wait.nibbling = false;
      floater(G, G.bobber.x, WATER_Y - 46, 'Spooked it!', '#ffb3a0', 22);
      say(G, 'Too eager — that was only a nibble. Let it commit.');
      sfx.escape();
    } else {
      G.wait.biteAt = Math.max(G.wait.t + 0.5, G.wait.biteAt - 0.45);
      G.ripples.push({ x: G.bobber.x, y: WATER_Y + 4, r: 4, life: 0, ttl: 1 });
      sfx.nibble();
    }
  }
}

function startFight(G, grade) {
  const species = G.wait.species || pickSpecies(G);
  const sizeRoll = Math.pow(G.rand(), 0.7);
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * sizeRoll;
  const perfect = grade === 'PERFECT';
  G.fight = {
    species,
    kg,
    grade,
    progress: perfect ? 26 : grade === 'Good' ? 16 : 8,
    tension: 34,
    stamina: 1,
    surgeT: 2 + G.rand() * 2.4,
    surging: 0,
    telegraph: 0,
    fishX: G.bobber.x,
    fishY: WATER_Y + 70 + G.rand() * 60,
    dir: G.rand() < 0.5 ? -1 : 1,
    leap: 0,
    tickT: 0,
    strainT: 0,
  };
  G.phase = 'fight';
  G.combo = perfect ? G.combo + 1 : 0;
  if (perfect) questEvent(G, 'perfect', 1);
  splash(G, G.bobber.x, WATER_Y, 34, 1.2);
  sfx.hook(perfect);
  floater(G, G.bobber.x, WATER_Y - 90, `${grade} HOOK!`, perfect ? '#ffd166' : '#cfe8ff', perfect ? 34 : 27);
  say(G, perfect
    ? 'Perfect hook! Hold to reel — ease off when the line screams red.'
    : 'Fish on! Hold to reel, release through its surges.');
}

function landCatch(G) {
  const f = G.fight;
  const s = f.species;
  const sizeBonus = 0.7 + ((f.kg - s.kg[0]) / Math.max(0.01, s.kg[1] - s.kg[0])) * 0.9;
  const comboBonus = 1 + Math.min(4, G.combo) * 0.1;
  const coins = Math.round(s.coins * sizeBonus * comboBonus);
  const xp = 6 + s.rarity * 7 + Math.round(f.kg);
  G.coins += coins;
  G.xp += xp;
  while (G.xp >= G.level * 60) {
    G.xp -= G.level * 60;
    G.level += 1;
    floater(G, ANGLER.x + 90, ANGLER.y - 210, `ANGLER LEVEL ${G.level}!`, '#ffd166', 30);
  }
  G.caught += 1;
  G.dayCaught += 1;
  G.dayCoins += coins;
  G.bestKg = Math.max(G.bestKg, f.kg);
  const entry = G.log[s.id] || { count: 0, bestKg: 0 };
  const isNew = entry.count === 0;
  const isRecord = f.kg > entry.bestKg;
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, f.kg);
  G.log[s.id] = entry;
  G.lastCatch = { species: s, kg: f.kg, coins, xp, isNew, isRecord, grade: f.grade };
  G.recent.unshift({ species: s, kg: f.kg, coins, when: `${SPOTS[G.spot].name}` });
  G.recent = G.recent.slice(0, 8);
  G.phase = 'catch';
  G.fight = null;
  G.flash = 0.5;
  splash(G, ANGLER.x + 190, WATER_Y, 42, 1.35);
  sfx.catchFish(s.rarity);
  sfx.splash(true);
  questEvent(G, 'catch', 1);
  questEvent(G, 'earn', coins);
  if (s.rarity >= 2) questEvent(G, 'rare', 1);
  if (f.kg > 4) questEvent(G, 'heavy', 1);
  if (timeIndex(G.clock) === 3) questEvent(G, 'night', 1);
  say(G, `${s.name} landed! Click or press Space to cast again.`);
}

function loseFish(G, why) {
  const name = G.fight ? G.fight.species.name : 'The fish';
  G.fight = null;
  G.phase = 'aim';
  G.combo = 0;
  splash(G, G.bobber.x, WATER_Y, 26, 1);
  if (why === 'snap') { sfx.snap(); say(G, 'The line snapped! Release sooner when tension runs red.'); }
  else { sfx.escape(); say(G, `${name} slipped the hook and melted into the dark.`); }
  floater(G, G.bobber.x, WATER_Y - 70, why === 'snap' ? 'LINE SNAPPED!' : 'IT GOT AWAY…', '#ffb3a0', 28);
}

function questEvent(G, kind, amount) {
  for (const q of G.quests) {
    if (q.kind !== kind || G.questDone.includes(q.id)) continue;
    q.progress = Math.min(q.goal, q.progress + amount);
    if (q.progress >= q.goal) {
      G.questDone.push(q.id);
      G.coins += q.reward;
      floater(G, W / 2, 128, `QUEST DONE  +${q.reward} coins`, '#7fe0b2', 28);
      sfx.quest();
    }
  }
}

export function buyGear(G, id) {
  const track = GEAR.find((g) => g.id === id);
  const level = G.gear[id];
  if (!track || level >= track.max) return false;
  const cost = track.cost[level];
  if (G.coins < cost) { sfx.denied(); say(G, `Not enough coins for ${track.name} ${level + 1} — it costs ${cost}.`); return false; }
  G.coins -= cost;
  G.gear[id] += 1;
  sfx.buy();
  say(G, `${track.name} upgraded to level ${G.gear[id]}. ${track.blurb}`);
  return true;
}

export function buyBait(G, index) {
  const bait = BAITS[index];
  if (index === 0) { G.bait = 0; sfx.ui(); return true; }
  if (G.coins < bait.cost) { sfx.denied(); say(G, `${bait.name} costs ${bait.cost} coins a piece.`); return false; }
  G.coins -= bait.cost;
  G.baitStock[index] += 1;
  G.bait = index;
  sfx.buy();
  say(G, `${bait.name} on the hook. ${bait.blurb}`);
  return true;
}

export function selectSpot(G, index) {
  const spot = SPOTS[index];
  if (G.coins < spot.unlock && G.spot !== index && !G['spotSeen' + index]) {
    // Unlock is a one-time toll paid from the coin purse.
    if (G.coins < spot.unlock) {
      sfx.denied();
      say(G, `${spot.name} opens for ${spot.unlock} coins. You have ${G.coins}.`);
      return false;
    }
  }
  if (index !== G.spot && spot.unlock > 0 && !G['spotSeen' + index]) {
    G.coins -= spot.unlock;
    G['spotSeen' + index] = true;
    floater(G, W / 2, 150, `${spot.name} unlocked!`, '#ffd166', 30);
  }
  G.spot = index;
  G.phase = 'aim';
  G.fight = null;
  G.wait = null;
  G.shadows = [];
  for (let i = 0; i < 7; i++) G.shadows.push(newShadow(G, true));
  sfx.ui();
  say(G, `${spot.name}. ${spot.blurb}`);
  return true;
}

export function updateGame(G, dt) {
  if (G.paused) return;
  G.t += dt;
  G.messageT += dt;
  G.flash = Math.max(0, G.flash - dt);
  G.shake = Math.max(0, G.shake - dt * 2.2);

  // The clock: one game hour every 15 seconds; dawn starts a fresh day.
  const before = G.clock;
  G.clock = (G.clock + dt / 15) % 24;
  if (before < 5 && G.clock >= 5) {
    G.day += 1;
    floater(G, W / 2, 110, `— Day ${G.day} —`, '#ffe9b0', 32);
    say(G, `Day ${G.day}. Yesterday's catch was worth ${G.dayCoins} coins. New quests are up.`);
    G.dayCaught = 0;
    G.dayCoins = 0;
    rollQuests(G);
  }

  // Ambient fish shadows drift; while waiting they gather at the bobber.
  for (const sh of G.shadows) {
    sh.phase += dt * 3;
    if (G.phase === 'waiting' || G.phase === 'bite') {
      const dx = G.bobber.x - sh.x;
      sh.vx += Math.sign(dx) * dt * 26;
      sh.vx = Math.max(-70, Math.min(70, sh.vx));
      if (Math.abs(dx) < 60) sh.vx *= 0.96;
    }
    sh.x += sh.vx * dt;
    if (sh.x < 390) { sh.x = 390; sh.vx = Math.abs(sh.vx); }
    if (sh.x > 1250) { sh.x = 1250; sh.vx = -Math.abs(sh.vx); }
  }
  if (G.rand() < dt * 0.08 && G.shadows.length < 9) G.shadows.push(newShadow(G));

  if (G.phase === 'charge') {
    G.power += G.powerDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  }

  if (G.phase === 'flying') {
    const b = G.bobber;
    b.vy += 900 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= WATER_Y && b.vy > 0) {
      b.x = b.targetX;
      landBobber(G);
      if (G.bait > 0) {
        G.baitStock[G.bait] -= 1;
        if (G.baitStock[G.bait] <= 0) {
          say(G, `That was the last ${BAITS[G.bait].name}. Back to bread crumbs.`);
          G.bait = 0;
        }
      }
    }
  }

  if (G.phase === 'waiting' && G.wait) {
    const w = G.wait;
    w.t += dt;
    w.nibbling = false;
    if (w.nibbles > 0 && w.t >= w.nibbleAt) {
      w.nibbles -= 1;
      w.nibbling = true;
      w.nibbleT = 0.55;
      w.nibbleAt = w.t + 0.7 + G.rand() * 0.9;
      G.ripples.push({ x: G.bobber.x, y: WATER_Y + 4, r: 3, life: 0, ttl: 0.9 });
      sfx.nibble();
      floater(G, G.bobber.x, WATER_Y - 40, '…nibble', '#b8c7d9', 19);
    }
    if (w.nibbleT > 0) { w.nibbleT -= dt; w.nibbling = w.nibbleT > 0; }
    if (w.t >= w.biteAt) {
      w.species = pickSpecies(G);
      // Deep casts and a long wait both favour the bigger end of the pool.
      if (w.depth > 0.72 && G.rand() < 0.4) {
        const better = pickSpecies(G);
        if (better.rarity > w.species.rarity) w.species = better;
      }
      w.biteT = 0;
      G.phase = 'bite';
      splash(G, G.bobber.x, WATER_Y, 16, 0.9);
      sfx.bite();
      say(G, 'BITE! Hook it — now!');
    }
  }

  if (G.phase === 'bite' && G.wait) {
    G.wait.biteT += dt;
    const window = 0.95 + G.gear.rod * 0.09;
    if (G.wait.biteT > window) {
      G.phase = 'aim';
      G.wait = null;
      G.combo = 0;
      sfx.escape();
      floater(G, G.bobber.x, WATER_Y - 60, 'TOO SLOW…', '#ffb3a0', 26);
      say(G, 'It spat the hook. The ! is your moment — strike inside it.');
    }
  }

  if (G.phase === 'fight' && G.fight) updateFight(G, dt);

  // Particles, ripples and floating text.
  for (const p of G.particles) {
    p.life += dt;
    p.vy += p.grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  G.particles = G.particles.filter((p) => p.life < p.ttl && p.y < WATER_Y + 26);
  for (const r of G.ripples) { r.life += dt; r.r += dt * 46; }
  G.ripples = G.ripples.filter((r) => r.life < r.ttl);
  for (const f of G.floaters) { f.life += dt; f.y -= dt * 34; }
  G.floaters = G.floaters.filter((f) => f.life < f.ttl);
}

function updateFight(G, dt) {
  const f = G.fight;
  const s = f.species;
  // A tired fish fights weaker: every fight resolves, one way or the other.
  const strength = s.fight * (0.75 + f.kg / Math.max(1, s.kg[1]) * 0.55) * (0.5 + 0.5 * f.stamina);

  // Surge cycle: a telegraphed pull. Reeling through it is how lines snap.
  f.surgeT -= dt;
  if (f.surgeT <= 0.55 && f.surging <= 0) f.telegraph = 0.55;
  if (f.telegraph > 0) {
    f.telegraph -= dt;
    if (f.telegraph <= 0) {
      f.surging = 0.85 + G.rand() * 0.5;
      f.dir = G.rand() < 0.5 ? -1 : 1;
      floater(G, f.fishX, WATER_Y - 64, 'SURGE!', '#ff9d7a', 24);
    }
  }
  if (f.surging > 0) {
    f.surging -= dt;
    if (f.surging <= 0) f.surgeT = (2.1 + G.rand() * 2.2) / Math.max(0.5, strength);
  }

  const safeHi = 72 + G.gear.line * 3;
  if (G.reeling) {
    const inZone = f.tension >= 30 && f.tension <= safeHi;
    f.progress += dt * (6.6 + G.gear.rod * 1.5) * (inZone ? 1.45 : 0.8) / Math.max(0.55, strength);
    f.tension += dt * (f.surging > 0 ? 54 : 21) * strength / (1 + G.gear.line * 0.16);
    f.stamina = Math.max(0, f.stamina - dt * (inZone ? 0.09 : 0.05));
    f.tickT -= dt;
    if (f.tickT <= 0) { f.tickT = 0.09; sfx.reelTick(); }
  } else {
    f.tension -= dt * (f.surging > 0 ? 6 : 30);
    f.progress -= dt * (f.surging > 0 ? 2.6 : 0.7) * strength;
    f.stamina = Math.min(1, f.stamina + dt * 0.02);
  }
  if (f.surging > 0 && !G.reeling) f.tension += dt * 9 * strength;

  f.tension = Math.max(0, Math.min(104, f.tension));
  f.progress = Math.max(0, f.progress);
  f.fishX += f.dir * dt * (f.surging > 0 ? 150 : 42) * strength;
  f.fishX = Math.max(430, Math.min(1200, f.fishX));
  if (f.fishX <= 432 || f.fishX >= 1198) f.dir *= -1;
  // The fish is drawn toward the pier as progress climbs, and leaps when close.
  const homeX = 470 + (1 - f.progress / 100) * 430;
  f.fishX += (homeX - f.fishX) * dt * 0.35;
  f.leap = Math.max(0, f.leap - dt * 1.4);
  if (f.progress > 62 && G.rand() < dt * 0.55 && f.leap <= 0) {
    f.leap = 1;
    splash(G, f.fishX, WATER_Y, 22, 1.1);
    sfx.splash();
  }
  if (f.tension > safeHi + 14) {
    G.shake = Math.min(1, G.shake + dt * 2);
    f.strainT -= dt;
    if (f.strainT <= 0) { f.strainT = 0.34; sfx.strain(); }
  }

  G.bobber.x = f.fishX;
  G.bobber.y = WATER_Y - Math.sin(Math.min(1, f.leap) * Math.PI) * 86;

  if (f.tension >= 100) { loseFish(G, 'snap'); return; }
  if (f.progress >= 100) { landCatch(G); return; }
  if (f.progress <= 0 && f.stamina >= 1 && G.t > 0 && f.surging <= 0 && !G.reeling && f.tension < 4) {
    // Only a fully rested fish at zero progress shakes free; keep pressure on.
    if (G.rand() < dt * 0.25) loseFish(G, 'slip');
  }
}

export { RARITY };
