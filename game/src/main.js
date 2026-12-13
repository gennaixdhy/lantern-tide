// Lantern Tide boot: canvas scaling, keyboard and mouse input, the frame
// loop, and saving the angler's progress between visits.

import {
  W, H, createGame, updateGame, startCharge, releaseCast, hookAttempt,
  buyGear, buyBait, selectSpot, say,
} from './fishing.js';
import { GEAR } from './data.js';
import { drawScene } from './render.js';
import { drawHud, chipRects, closeRect, gearBuyRect, baitRect, spotRect } from './hud.js';
import { applyShot } from './shots.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const G = createGame(seed);
if (shot) applyShot(G, shot);
else loadSave();
window.__lantern = G;

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = {
    scale,
    ox: (canvas.width - W * scale) / 2,
    oy: (canvas.height - H * scale) / 2,
  };
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function openPanel(name) {
  if (G.phase === 'fight' || G.phase === 'flying' || G.phase === 'bite') {
    say(G, 'Not mid-fight! Land this fish first.');
    return;
  }
  G.panel = G.panel === name ? null : name;
  sfx.ui();
}

function panelClick(p) {
  if (G.panel === 'spots') {
    for (let i = 0; i < 3; i++) {
      if (inside(p, spotRect(i))) {
        if (selectSpot(G, i)) { G.panel = null; save(); }
        return;
      }
    }
    G.panel = null;
    return;
  }
  if (inside(p, closeRect())) { G.panel = null; sfx.ui(); return; }
  if (G.panel === 'shop') {
    for (let i = 0; i < GEAR.length; i++) {
      if (inside(p, gearBuyRect(i))) { buyGear(G, GEAR[i].id); save(); return; }
    }
    for (let i = 0; i < 3; i++) {
      if (inside(p, baitRect(i))) { buyBait(G, i); save(); return; }
    }
  }
}

function press() {
  ensureAudio();
  if (G.paused) return;
  if (G.phase === 'catch') {
    G.phase = 'aim';
    say(G, 'Hold to charge your cast — release to throw the line.');
    sfx.ui();
    return;
  }
  if (G.phase === 'aim') startCharge(G);
  else if (G.phase === 'waiting' || G.phase === 'bite') hookAttempt(G);
  else if (G.phase === 'fight') G.reeling = true;
}

function release() {
  if (G.phase === 'charge') releaseCast(G);
  G.reeling = false;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  G.aimX = Math.max(430, Math.min(1210, p.x));
});
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = toGame(event);
  G.aimX = Math.max(430, Math.min(1210, p.x));
  if (G.panel) { panelClick(p); return; }
  for (const chip of chipRects()) {
    if (inside(p, chip)) { openPanel(chip.id); return; }
  }
  press();
});
window.addEventListener('pointerup', release);
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ') {
    event.preventDefault();
    if (!G.panel) press();
  } else if (key === 'l') openPanel('log');
  else if (key === 'b') openPanel('shop');
  else if (key === 'escape') { G.panel = null; }
  else if (key === 'm') { ensureAudio(); say(G, toggleMute() ? 'Sound off.' : 'Sound on.'); }
  else if (key === 'p') { G.paused = !G.paused; }
  else if (key >= '1' && key <= '3') {
    ensureAudio();
    if (G.panel === 'spots' || G.phase === 'aim') {
      if (selectSpot(G, Number(key) - 1)) { G.panel = null; save(); }
    } else openPanel('spots');
  } else if (key === 'r' && (G.phase === 'waiting' || G.phase === 'bite')) {
    G.phase = 'aim';
    G.wait = null;
    say(G, 'Reeled the lure back in. Cast again when ready.');
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') release();
});

function save() {
  if (shot) return;
  try {
    localStorage.setItem('lantern-tide-save-v1', JSON.stringify({
      coins: G.coins, xp: G.xp, level: G.level, caught: G.caught,
      bestKg: G.bestKg, gear: G.gear, log: G.log, spot: G.spot,
      baitStock: [0, G.baitStock[1], G.baitStock[2]],
      spotSeen1: !!G.spotSeen1, spotSeen2: !!G.spotSeen2,
    }));
  } catch { /* private mode: the tide keeps no record */ }
}

function loadSave() {
  try {
    const raw = localStorage.getItem('lantern-tide-save-v1');
    if (!raw) return;
    const s = JSON.parse(raw);
    Object.assign(G, {
      coins: s.coins ?? G.coins, xp: s.xp ?? 0, level: s.level ?? 1,
      caught: s.caught ?? 0, bestKg: s.bestKg ?? 0,
      gear: { ...G.gear, ...s.gear }, log: s.log || {}, spot: s.spot || 0,
    });
    if (s.baitStock) G.baitStock = [Infinity, s.baitStock[1] || 0, s.baitStock[2] || 0];
    G.spotSeen1 = !!s.spotSeen1;
    G.spotSeen2 = !!s.spotSeen2;
    if (G.caught > 0) say(G, `Welcome back, angler. ${G.caught} fish in the logbook — hold to cast.`);
  } catch { /* a fresh tide */ }
}

let last = performance.now();
let lastMessage = '';
let saveT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // A ?shot= staging holds its moment still so screenshots are repeatable.
  if (shot) { /* staged frame */ }
  else if (G.panel) G.t += dt;
  else updateGame(G, dt);
  if (G.message !== lastMessage) {
    lastMessage = G.message;
    status.textContent = G.message;
  }
  saveT += dt;
  if (saveT > 6) { saveT = 0; save(); }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1626';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  drawScene(ctx, G);
  drawHud(ctx, G);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
