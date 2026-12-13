// Lantern Tide interface: top bar, quests, tension meter, catch card,
// logbook, tackle shop and spot picker. Layout rects are exported so the
// input handler in main.js clicks exactly what is drawn here.

import { W, H, WATER_Y, timeIndex } from './fishing.js';
import { SPECIES, SPOTS, TIMES, GEAR, BAITS, RARITY } from './data.js';
import { panel, roundRect, text, drawFish } from './render.js';

export const chipRects = () => [
  { id: 'log', label: 'Logbook [L]', x: 872, y: 606, w: 118, h: 38 },
  { id: 'shop', label: 'Shop [B]', x: 1000, y: 606, w: 104, h: 38 },
  { id: 'spots', label: 'Spots [1-3]', x: 1114, y: 606, w: 128, h: 38 },
];
export const closeRect = () => ({ x: W - 196, y: 78, w: 44, h: 40 });
export const gearBuyRect = (i) => ({ x: 862, y: 168 + i * 86, w: 132, h: 52 });
export const baitRect = (i) => ({ x: 168 + i * 324, y: 538, w: 296, h: 84 });
export const spotRect = (i) => ({ x: 150 + i * 338, y: 168, w: 314, h: 356 });

function clockLabel(G) {
  const hh = Math.floor(G.clock);
  const mm = Math.floor((G.clock - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function bar(ctx, x, y, w, h, frac, fill, bg = 'rgba(255,255,255,0.14)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function drawHud(ctx, G) {
  const spot = SPOTS[G.spot];
  const ti = timeIndex(G.clock);

  // Title block, top left (hidden under a full panel)
  if (!G.panel) panel(ctx, 16, 14, 452, 68);
  if (!G.panel) {
    text(ctx, '🏮 LANTERN TIDE', 36, 38, 29, '#ffd166', 'left', 800);
    text(ctx, `${spot.name} · ${TIMES[ti].icon} ${TIMES[ti].name} ${clockLabel(G)} · Day ${G.day}`, 36, 64, 18, '#cfe0f2');
  }

  // Purse and tally, top right — the catch is always counted on screen
  if (!G.panel) {
    panel(ctx, 812, 14, 452, 68);
    text(ctx, `● ${G.coins} coins`, 836, 38, 26, '#ffd166', 'left', 800);
    text(ctx, `🐟 ${G.caught} caught`, 1018, 38, 24, '#cfe8ff', 'left', 700);
    text(ctx, `Today: ${G.dayCaught} fish · worth ${G.dayCoins} coins · Angler Lv ${G.level}`, 836, 64, 17, '#a9c2dc');
  }

  // Daily quests
  if (!G.panel) {
    panel(ctx, 962, 94, 302, 132, 'rgba(10,24,40,0.72)');
    text(ctx, '✦ Daily quests', 982, 116, 19, '#ffd166', 'left', 800);
    G.quests.forEach((q, i) => {
      const done = G.questDone.includes(q.id);
      const y = 144 + i * 27;
      text(ctx, done ? '✓' : '○', 982, y, 18, done ? '#7fe0b2' : '#8fa8c8');
      text(ctx, q.text, 1006, y, 15, done ? '#7fe0b2' : '#e8eef8');
      text(ctx, `${q.progress}/${q.goal} · +${q.reward}`, 1246, y, 15, '#ffd166', 'right', 700);
    });
  }

  // Bait on the hook, bottom left
  if (!G.panel) {
    const bait = BAITS[G.bait];
    panel(ctx, 16, 592, 252, 60, 'rgba(10,24,40,0.72)');
    const stock = G.bait === 0 ? '∞' : `×${G.baitStock[G.bait]}`;
    text(ctx, `Bait: ${bait.name} ${stock}`, 34, 614, 18, '#f4ecd8', 'left', 700);
    text(ctx, 'M mute · P pause · R reel in', 34, 638, 14, '#8fa8c8');
  }

  // Panel chips, bottom right
  if (!G.panel) {
    for (const chip of chipRects()) {
      panel(ctx, chip.x, chip.y, chip.w, chip.h, 'rgba(16,38,60,0.85)');
      text(ctx, chip.label, chip.x + chip.w / 2, chip.y + chip.h / 2 + 1, 17, '#ffe9b0', 'center', 700);
    }
  }

  if (G.phase === 'charge') drawPower(ctx, G);
  if (G.phase === 'fight' && G.fight) drawFight(ctx, G);
  if (G.phase === 'waiting') {
    text(ctx, 'Click / Space: twitch the lure', G.bobber.x, WATER_Y + 118, 17, 'rgba(230,242,255,0.85)', 'center', 600);
  }

  // Message bar
  if (!G.panel) {
    panel(ctx, 240, 660, 800, 46, 'rgba(8,18,34,0.85)');
    text(ctx, G.message, W / 2, 684, 20, '#f8f2df', 'center', 600);
  }

  // Floating announcements
  for (const f of G.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - f.life / f.ttl);
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 8;
    text(ctx, f.text, f.x, f.y, f.size, f.color, 'center', 800);
    ctx.restore();
  }

  if (G.phase === 'catch' && G.lastCatch) drawCatchCard(ctx, G);
  if (G.panel === 'log') drawLog(ctx, G);
  if (G.panel === 'shop') drawShop(ctx, G);
  if (G.panel === 'spots') drawSpots(ctx, G);
  if (G.paused) {
    ctx.fillStyle = 'rgba(4,10,22,0.55)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, H / 2 - 16, 54, '#ffe9b0', 'center', 800);
    text(ctx, 'Press P to keep fishing', W / 2, H / 2 + 34, 22, '#cfe0f2', 'center');
  }
}

function drawPower(ctx, G) {
  const x = 470, y = 596, w = 340, h = 30;
  panel(ctx, x - 18, y - 34, w + 36, 82, 'rgba(8,18,34,0.85)');
  text(ctx, 'CAST POWER', x + w / 2, y - 16, 17, '#ffd166', 'center', 800);
  bar(ctx, x, y, w, h, 1, 'rgba(255,255,255,0.1)');
  // Sweet zone: far enough for deep water, short of the reeds
  roundRect(ctx, x + w * 0.62, y, w * 0.24, h, 8);
  ctx.fillStyle = 'rgba(127,224,178,0.4)';
  ctx.fill();
  bar(ctx, x, y, w, h, G.power, G.power > 0.86 ? '#ff9d7a' : '#ffd166', 'rgba(0,0,0,0)');
  text(ctx, G.power > 0.86 ? 'too far!' : G.power > 0.62 ? 'deep water!' : '', x + w / 2, y + h / 2 + 1, 16, '#22304a', 'center', 800);
}

function drawFight(ctx, G) {
  const f = G.fight;
  const x = 336, y = 522, w = 516;
  panel(ctx, x, y, w, 122, 'rgba(8,18,34,0.88)');
  text(ctx, `${f.species.name} — ${f.kg.toFixed(2)} kg`, x + 24, y + 26, 23, '#ffe9b0', 'left', 800);
  text(ctx, f.surging > 0 ? 'SURGE — RELEASE!' : f.telegraph > 0 ? 'It is about to surge…' : G.reeling ? 'Reeling…' : 'Hold to reel',
    x + w - 24, y + 26, 19, f.surging > 0 ? '#ff9d7a' : '#a9c2dc', 'right', 800);
  // Tension meter with its safe zone painted in
  const safeHi = 72 + G.gear.line * 3;
  const tx = x + 24, tw = w - 48;
  text(ctx, 'LINE TENSION', tx, y + 54, 14, '#8fa8c8', 'left', 800);
  bar(ctx, tx, y + 64, tw, 20, 1, 'rgba(255,90,70,0.35)');
  roundRect(ctx, tx + tw * 0.3, y + 64, tw * (safeHi - 30) / 100, 20, 9);
  ctx.fillStyle = 'rgba(127,224,178,0.45)';
  ctx.fill();
  const tColor = f.tension > safeHi + 12 ? '#ff5a46' : f.tension > safeHi ? '#ffb35c' : '#ffd166';
  bar(ctx, tx, y + 64, tw, 20, f.tension / 100, tColor, 'rgba(0,0,0,0)');
  text(ctx, 'safe zone', tx + tw * (30 + safeHi) / 200, y + 75, 13.5, '#10301f', 'center', 800);
  // Landing progress
  text(ctx, 'LANDING', tx, y + 100, 14, '#8fa8c8', 'left', 800);
  bar(ctx, tx + 92, y + 92, tw - 92, 16, f.progress / 100, '#6fc3ff');
  text(ctx, `${Math.floor(f.progress)}%`, tx + tw - 4, y + 100, 15, '#cfe8ff', 'right', 800);
}

function drawCatchCard(ctx, G) {
  const c = G.lastCatch;
  const s = c.species;
  const rarity = RARITY[s.rarity];
  ctx.fillStyle = 'rgba(4,10,22,0.45)';
  ctx.fillRect(0, 0, W, H);
  const x = 330, y = 104, w = 620, h = 452;
  panel(ctx, x, y, w, h, 'rgba(12,28,48,0.96)');
  text(ctx, 'CAUGHT!', W / 2, y + 42, 34, '#ffd166', 'center', 800);
  if (c.isNew) {
    roundRect(ctx, x + w - 168, y + 20, 140, 38, 19);
    ctx.fillStyle = '#2e8f5b';
    ctx.fill();
    text(ctx, 'NEW SPECIES', x + w - 98, y + 40, 16, '#ffffff', 'center', 800);
  }
  if (c.isRecord && !c.isNew) {
    roundRect(ctx, x + 28, y + 20, 140, 38, 19);
    ctx.fillStyle = '#8a5fd0';
    ctx.fill();
    text(ctx, 'NEW RECORD', x + 98, y + 40, 16, '#ffffff', 'center', 800);
  }
  // The fish itself, big, over a pool of lantern light
  const pool = ctx.createRadialGradient(W / 2, y + 168, 10, W / 2, y + 168, 250);
  pool.addColorStop(0, 'rgba(120,190,235,0.4)');
  pool.addColorStop(1, 'rgba(120,190,235,0)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(W / 2, y + 176, 262, 104, 0, 0, Math.PI * 2); ctx.fill();
  drawFish(ctx, s, W / 2, y + 168, 330, 1, { wiggle: G.t * 5, glow: s.pattern === 'glow' });
  text(ctx, s.name, W / 2, y + 272, 38, '#ffffff', 'center', 800);
  const stars = '★'.repeat(rarity.stars) + '☆'.repeat(5 - rarity.stars);
  text(ctx, `${stars}  ${rarity.name}`, W / 2, y + 308, 23, rarity.color, 'center', 800);
  text(ctx, `${c.kg.toFixed(2)} kg   ·   +${c.coins} coins   ·   +${c.xp} XP   ·   ${c.grade} hook`,
    W / 2, y + 344, 23, '#ffe9b0', 'center', 700);
  text(ctx, s.note, W / 2, y + 382, 18.5, '#b9cde6', 'center', 500);
  text(ctx, `Catch #${G.caught} · today worth ${G.dayCoins} coins — click or Space to cast again`,
    W / 2, y + 418, 17, '#8fa8c8', 'center', 600);
}

function drawPanelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(4,10,22,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 130, 58, 1020, 584, 'rgba(10,26,46,0.97)');
  text(ctx, title, 168, 104, 36, '#ffd166', 'left', 800);
  text(ctx, subtitle, 168, 138, 19, '#a9c2dc');
  const c = closeRect();
  roundRect(ctx, c.x, c.y, c.w, c.h, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fill();
  text(ctx, '✕', c.x + c.w / 2, c.y + c.h / 2 + 1, 22, '#ffe9b0', 'center', 800);
}

function drawLog(ctx, G) {
  const found = SPECIES.filter((s) => G.log[s.id]).length;
  drawPanelShell(ctx, '📖 Catch Logbook',
    `${found} of ${SPECIES.length} species found · ${G.caught} fish all time · best ${G.bestKg.toFixed(2)} kg · today: ${G.dayCaught} fish worth ${G.dayCoins} coins`);
  SPECIES.forEach((s, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 162 + col * 244;
    const y = 162 + row * 132;
    const entry = G.log[s.id];
    roundRect(ctx, x, y, 228, 118, 13);
    ctx.fillStyle = entry ? 'rgba(30,58,92,0.85)' : 'rgba(16,30,52,0.8)';
    ctx.fill();
    ctx.strokeStyle = entry ? RARITY[s.rarity].color : 'rgba(140,165,200,0.25)';
    ctx.lineWidth = entry ? 2 : 1;
    ctx.stroke();
    drawFish(ctx, s, x + 114, y + 40, 128, 1, {
      silhouette: !entry, wiggle: G.t * 4 + i, glow: !!entry && s.pattern === 'glow',
      alpha: entry ? 1 : 0.75,
    });
    text(ctx, entry ? s.name : '???', x + 114, y + 82, 17.5, entry ? '#ffffff' : '#7d94b4', 'center', 800);
    text(ctx, entry
      ? `${'★'.repeat(RARITY[s.rarity].stars)} · ×${entry.count} · best ${entry.bestKg.toFixed(2)} kg`
      : `${SPOTS[s.spots[0]].name} · ${s.times.map((t) => TIMES[t].name).join('/')}`,
    x + 114, y + 104, 14.5, entry ? RARITY[s.rarity].color : '#63799a', 'center', 600);
  });
  const recent = G.recent.length
    ? 'Latest: ' + G.recent.slice(0, 4).map((r) => `${r.species.name} ${r.kg.toFixed(2)}kg (+${r.coins})`).join('   ·   ')
    : 'No catches yet today — the water is waiting.';
  text(ctx, recent, W / 2, 584, 17.5, '#cfe0f2', 'center', 600);
  text(ctx, 'Press L or ✕ to return to the pier', W / 2, 616, 15.5, '#7d94b4', 'center');
}

const GEAR_ICONS = { rod: '🎣', line: '🧵', lure: '✨', lantern: '🏮' };

function drawShop(ctx, G) {
  drawPanelShell(ctx, '🛒 Tackle Shop',
    `Gear changes the cast, the fight and what comes to look. You have ● ${G.coins} coins.`);
  GEAR.forEach((track, i) => {
    const y = 158 + i * 86;
    const level = G.gear[track.id];
    roundRect(ctx, 168, y, 944, 74, 13);
    ctx.fillStyle = 'rgba(24,48,78,0.85)';
    ctx.fill();
    text(ctx, GEAR_ICONS[track.id], 204, y + 38, 34, '#ffe9b0', 'center');
    text(ctx, `${track.name}  Lv ${level}`, 246, y + 26, 24, '#ffffff', 'left', 800);
    text(ctx, track.blurb, 246, y + 54, 17, '#a9c2dc');
    for (let p = 0; p < track.max; p++) {
      ctx.beginPath();
      ctx.arc(660 + p * 34, y + 38, 12, 0, Math.PI * 2);
      ctx.fillStyle = p < level ? '#ffd166' : 'rgba(255,255,255,0.14)';
      ctx.fill();
    }
    const r = gearBuyRect(i);
    const maxed = level >= track.max;
    const cost = maxed ? 0 : track.cost[level];
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = maxed ? 'rgba(255,255,255,0.12)' : G.coins >= cost ? '#2e8f5b' : 'rgba(160,70,50,0.55)';
    ctx.fill();
    text(ctx, maxed ? 'MAX' : `Buy ● ${cost}`, r.x + r.w / 2, r.y + r.h / 2 + 1, 20, '#ffffff', 'center', 800);
  });
  text(ctx, 'Bait (one piece is used per cast)', 168, 522, 19, '#ffd166', 'left', 800);
  BAITS.forEach((bait, i) => {
    const r = baitRect(i);
    roundRect(ctx, r.x, r.y, r.w, r.h, 13);
    ctx.fillStyle = G.bait === i ? 'rgba(46,110,86,0.9)' : 'rgba(24,48,78,0.85)';
    ctx.fill();
    ctx.strokeStyle = G.bait === i ? '#7fe0b2' : 'rgba(140,165,200,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const stock = i === 0 ? '∞' : `×${G.baitStock[i]}`;
    text(ctx, `${bait.name} ${stock}`, r.x + 18, r.y + 26, 20, '#ffffff', 'left', 800);
    text(ctx, i === 0 ? 'Free — click to use' : `● ${bait.cost} — click to buy & use`, r.x + 18, r.y + 52, 15.5, '#ffd166');
    text(ctx, bait.blurb, r.x + 18, r.y + 72, 13.5, '#a9c2dc');
  });
}

function drawSpots(ctx, G) {
  ctx.fillStyle = 'rgba(4,10,22,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'Choose your fishing spot', W / 2, 104, 38, '#ffd166', 'center', 800);
  text(ctx, 'Spots and times matter: every species keeps its own hours. You have ● ' + G.coins + ' coins.',
    W / 2, 140, 19, '#cfe0f2', 'center');
  SPOTS.forEach((spot, i) => {
    const r = spotRect(i);
    const seen = i === 0 || G['spotSeen' + i];
    const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    grad.addColorStop(0, spot.sky[0]);
    grad.addColorStop(0.55, spot.sky[1]);
    grad.addColorStop(0.72, spot.sky[2]);
    grad.addColorStop(0.73, spot.water[0]);
    grad.addColorStop(1, spot.water[1]);
    roundRect(ctx, r.x, r.y, r.w, r.h, 18);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = G.spot === i ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = G.spot === i ? 4 : 1.5;
    ctx.stroke();
    // A resident fish or two
    const residents = SPECIES.filter((s) => s.spots.includes(i)).slice(-3);
    residents.forEach((s, k) => {
      drawFish(ctx, s, r.x + 80 + k * 82, r.y + 268 + (k % 2) * 34, 92, k % 2 ? -1 : 1, {
        wiggle: G.t * 5 + k * 2, glow: s.pattern === 'glow', alpha: seen ? 1 : 0.55,
      });
    });
    text(ctx, spot.name, r.x + r.w / 2, r.y + 44, 30, '#ffffff', 'center', 800);
    text(ctx, spot.blurb, r.x + r.w / 2, r.y + 84, 16, '#e8eef8', 'center', 600);
    const rare = SPECIES.filter((s) => s.spots.includes(i) && s.rarity >= 2).map((s) => s.name);
    text(ctx, 'Rare here: ' + rare.slice(0, 2).join(', '), r.x + r.w / 2, r.y + 150, 15.5, '#ffe9b0', 'center', 600);
    text(ctx, rare.length > 2 ? rare.slice(2).join(', ') : '', r.x + r.w / 2, r.y + 174, 15.5, '#ffe9b0', 'center', 600);
    const label = G.spot === i ? '● FISHING HERE' : seen ? 'Click to move here' : `Unlock for ● ${spot.unlock}`;
    roundRect(ctx, r.x + 52, r.y + r.h - 58, r.w - 104, 42, 21);
    ctx.fillStyle = G.spot === i ? '#ffd166' : seen ? '#2e8f5b' : G.coins >= spot.unlock ? '#8a5fd0' : 'rgba(120,60,50,0.8)';
    ctx.fill();
    text(ctx, label, r.x + r.w / 2, r.y + r.h - 36, 18, G.spot === i ? '#4a2f10' : '#ffffff', 'center', 800);
  });
  text(ctx, 'Press 1, 2 or 3 — or Esc to stay', W / 2, 576, 18, '#a9c2dc', 'center');
}
