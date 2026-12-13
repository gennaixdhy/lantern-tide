// Lantern Tide painter: sky, water, pier, angler, line and every fish,
// all drawn in canvas from the species data. No image assets anywhere.

import { W, H, WATER_Y, ANGLER, rodTip, timeIndex } from './fishing.js';
import { SPOTS } from './data.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(10,24,40,0.82)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,209,102,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, size = 20, color = '#f4ecd8', align = 'left', weight = 600) {
  ctx.save();
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawFish(ctx, s, x, y, len, dir = 1, opts = {}) {
  const { alpha = 1, silhouette = false, wiggle = 0, glow = false } = opts;
  const eel = s.id === 'lantern-eel';
  const hgt = len * (eel ? 0.27 : 0.42);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  if (glow && !silhouette) {
    ctx.shadowColor = s.fin;
    ctx.shadowBlur = 26;
  }
  const body = silhouette ? 'rgba(8,20,36,0.55)' : s.body;
  const belly = silhouette ? 'rgba(8,20,36,0.4)' : s.belly;
  const fin = silhouette ? 'rgba(8,20,36,0.5)' : s.fin;
  const tailSwing = Math.sin(wiggle) * len * 0.07;

  // Tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * 0.85 + tailSwing, -len * 0.66, tailSwing);
  ctx.quadraticCurveTo(-len * 0.72, hgt * 0.85 + tailSwing, -len * 0.42, 0);
  ctx.fill();
  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 1.05, len * 0.22, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.28, -len * 0.18, -hgt * 0.42);
  ctx.fill();
  // Body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -hgt * 0.12, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, hgt * 0.16, len * 0.28, hgt * 0.36);
  ctx.quadraticCurveTo(-len * 0.12, hgt * 0.6, -len * 0.46, 0);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    if (s.pattern === 'stripes') {
      ctx.fillStyle = fin;
      ctx.globalAlpha = alpha * 0.55;
      for (let i = 0; i < 4; i++) {
        const bx = -len * 0.28 + i * len * 0.17;
        ctx.beginPath();
        ctx.ellipse(bx, 0, len * 0.045, hgt * 0.55, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (s.pattern === 'spots' || s.pattern === 'glow') {
      for (let i = 0; i < 14; i++) {
        const px = -len * 0.4 + seeded(i * 3 + len) * len * 0.8;
        const py = (seeded(i * 7 + len) - 0.5) * hgt * 0.7;
        ctx.fillStyle = s.pattern === 'glow' ? '#ffe9a0' : fin;
        ctx.globalAlpha = alpha * (s.pattern === 'glow' ? 0.95 : 0.5);
        if (s.pattern === 'glow') { ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 9; }
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.6, len * 0.022), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    // Scale arcs
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = alpha;
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.3 + i * len * 0.13, -hgt * 0.22 + row * hgt * 0.22, len * 0.055, 0.3, Math.PI - 0.3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Pectoral fin
  ctx.fillStyle = fin;
  ctx.globalAlpha = alpha * 0.9;
  ctx.beginPath();
  ctx.moveTo(len * 0.14, hgt * 0.12);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.62, -len * 0.1, hgt * 0.5);
  ctx.quadraticCurveTo(len * 0.02, hgt * 0.2, len * 0.14, hgt * 0.12);
  ctx.fill();
  ctx.globalAlpha = alpha;

  if (!silhouette) {
    // Gill curve and eye
    ctx.strokeStyle = 'rgba(20,30,50,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, hgt * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.12, Math.min(9, Math.max(2.4, len * 0.04)), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14202e';
    ctx.beginPath(); ctx.arc(len * 0.395, -hgt * 0.12, Math.min(5, Math.max(1.4, len * 0.024)), 0, Math.PI * 2); ctx.fill();
    // Mouth
    ctx.strokeStyle = 'rgba(20,30,50,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(len * 0.47, hgt * 0.08, len * 0.045, 0.4, 2.2);
    ctx.stroke();
    if (s.id === 'moonwhisker') {
      ctx.strokeStyle = '#ffe9a0';
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 7;
      ctx.lineWidth = 2.2;
      for (const dy of [-0.04, 0.1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, hgt * dy);
        ctx.quadraticCurveTo(len * 0.66, hgt * (dy - 0.12), len * 0.78, hgt * (dy - 0.3));
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    if (s.id === 'lantern-eel' || s.id === 'old-lantern') {
      // The little lamp it carries
      ctx.strokeStyle = fin;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(len * 0.34, -hgt * 0.3);
      ctx.quadraticCurveTo(len * 0.52, -hgt * 0.85, len * 0.62, -hgt * 0.7);
      ctx.stroke();
      const lamp = ctx.createRadialGradient(len * 0.64, -hgt * 0.66, 1, len * 0.64, -hgt * 0.66, len * 0.16);
      lamp.addColorStop(0, 'rgba(255,240,190,1)');
      lamp.addColorStop(0.35, 'rgba(255,209,102,0.85)');
      lamp.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = lamp;
      ctx.beginPath(); ctx.arc(len * 0.64, -hgt * 0.66, len * 0.16, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawSky(ctx, G) {
  const spot = SPOTS[G.spot];
  const ti = timeIndex(G.clock);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, spot.sky[0]);
  grad.addColorStop(0.55, spot.sky[1]);
  grad.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  if (ti === 1) { ctx.fillStyle = 'rgba(140,200,235,0.34)'; ctx.fillRect(0, 0, W, WATER_Y); }
  if (ti === 3) { ctx.fillStyle = 'rgba(4,8,30,0.42)'; ctx.fillRect(0, 0, W, WATER_Y); }
  if (ti === 0) { ctx.fillStyle = 'rgba(255,190,140,0.16)'; ctx.fillRect(0, 0, W, WATER_Y); }

  // Stars fade in at dusk and night
  if (ti >= 2) {
    for (let i = 0; i < 110; i++) {
      const x = seeded(i) * W;
      const y = seeded(i + 500) * (WATER_Y - 130);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(G.t * 1.4 + i));
      ctx.fillStyle = `rgba(255,246,220,${(ti === 3 ? 0.85 : 0.4) * tw})`;
      ctx.beginPath();
      ctx.arc(x, y, seeded(i + 900) * 1.7 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sun or moon riding the clock
  const dayFrac = ((G.clock - 6) / 12 + 1) % 1;
  const sunX = 140 + dayFrac * 1000;
  const sunY = WATER_Y - 60 - Math.sin(dayFrac * Math.PI) * 300;
  if (G.clock >= 5.4 && G.clock <= 19.6) {
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
    glow.addColorStop(0, 'rgba(255,226,160,0.95)');
    glow.addColorStop(0.25, 'rgba(255,180,100,0.45)');
    glow.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sunX, sunY, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe6b0';
    ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  } else {
    const nightFrac = ((G.clock - 19.6 + 24) % 24) / 10;
    const mx = 200 + nightFrac * 880;
    const my = 150 - Math.sin(Math.min(1, nightFrac) * Math.PI) * 70;
    const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 110);
    glow.addColorStop(0, 'rgba(220,232,255,0.8)');
    glow.addColorStop(1, 'rgba(180,200,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(mx, my, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef3ff';
    ctx.beginPath(); ctx.arc(mx, my, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(170,190,225,0.5)';
    ctx.beginPath(); ctx.arc(mx - 8, my - 5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 9, my + 8, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // Drifting clouds
  ctx.fillStyle = ti === 3 ? 'rgba(30,38,80,0.55)' : 'rgba(255,220,200,0.15)';
  for (let i = 0; i < 6; i++) {
    const cx = ((seeded(i + 40) * 1400 + G.t * (5 + i * 2)) % 1500) - 110;
    const cy = 56 + seeded(i + 80) * 130;
    for (let p = 0; p < 4; p++) {
      ctx.beginPath();
      ctx.ellipse(cx + p * 42 - 60, cy + Math.sin(p * 2.1) * 8, 52 - p * 7, 15 - p * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hills and a far shore with tiny lit windows
  ctx.fillStyle = spot.hill;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, WATER_Y - 66 - Math.sin(x * 0.004 + G.spot * 2) * 42 - Math.sin(x * 0.013) * 16);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(10,16,34,0.65)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, WATER_Y - 26 - Math.sin(x * 0.007 + 3 + G.spot) * 20);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = 480 + seeded(i + 300) * 760;
    const y = WATER_Y - 34 - seeded(i + 700) * 46;
    ctx.fillStyle = `rgba(255,209,102,${0.35 + 0.5 * Math.abs(Math.sin(G.t + i * 2))})`;
    ctx.fillRect(x, y, 3.4, 4.4);
  }
}

function drawWater(ctx, G) {
  const spot = SPOTS[G.spot];
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  const ti = timeIndex(G.clock);
  if (ti === 1) { ctx.fillStyle = 'rgba(90,170,220,0.2)'; ctx.fillRect(0, WATER_Y, W, H - WATER_Y); }

  // Light path shimmering toward the viewer
  for (let i = 0; i < 90; i++) {
    const y = WATER_Y + 8 + seeded(i + 1200) * (H - WATER_Y - 20);
    const spread = 60 + (y - WATER_Y) * 1.15;
    const cx = 880 + Math.sin(G.t * 0.7 + i) * 26;
    const x = cx + (seeded(i + 1600) - 0.5) * spread * 2;
    const len = 14 + seeded(i + 2000) * 46 * ((y - WATER_Y) / 260 + 0.4);
    const a = 0.05 + 0.16 * Math.abs(Math.sin(G.t * 1.8 + i * 1.7));
    ctx.strokeStyle = ti === 3 ? `rgba(190,215,255,${a})` : `rgba(255,205,140,${a + 0.04})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.lineTo(x + len / 2, y);
    ctx.stroke();
  }
  // Gentle wave lines everywhere
  ctx.strokeStyle = 'rgba(200,230,255,0.1)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 22 + row * 36;
    ctx.beginPath();
    for (let x = 360; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.02 + G.t * 1.6 + row * 1.8) * 3;
      if (x === 360) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Surface line
  ctx.fillStyle = 'rgba(255,240,210,0.35)';
  ctx.fillRect(0, WATER_Y - 1, W, 2);
}

function drawPierAndAngler(ctx, G) {
  // Pier deck and posts
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, ANGLER.y + 16, 372, 16);
  ctx.fillStyle = '#5d422c';
  for (let x = 4; x < 372; x += 34) ctx.fillRect(x, ANGLER.y + 16, 30, 7);
  ctx.fillStyle = '#38271a';
  for (const px of [36, 150, 268, 348]) ctx.fillRect(px, ANGLER.y + 30, 15, 190);
  ctx.strokeStyle = 'rgba(255,220,170,0.14)';
  ctx.lineWidth = 2;
  for (const px of [43, 157, 275, 355]) {
    ctx.beginPath();
    ctx.moveTo(px - 16, WATER_Y + 34 + Math.sin(G.t * 2 + px) * 3);
    ctx.lineTo(px + 16, WATER_Y + 34 + Math.cos(G.t * 2 + px) * 3);
    ctx.stroke();
  }

  // Lantern posts along the pier, brighter with the lantern upgrade
  const lampGlow = 0.55 + G.gear.lantern * 0.13 + (timeIndex(G.clock) === 3 ? 0.3 : 0);
  for (const [lx, ly] of [[64, ANGLER.y - 108], [338, ANGLER.y - 96]]) {
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(lx, ANGLER.y + 16); ctx.lineTo(lx, ly + 16); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 86 * lampGlow + 30);
    glow.addColorStop(0, `rgba(255,214,130,${0.75 * lampGlow})`);
    glow.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 86 * lampGlow + 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    roundRect(ctx, lx - 11, ly - 15, 22, 30, 7);
    ctx.fill();
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx - 11, ly - 4); ctx.lineTo(lx + 11, ly - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx - 11, ly + 6); ctx.lineTo(lx + 11, ly + 6); ctx.stroke();
  }

  // Bucket and tackle box
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(128, ANGLER.y + 16); ctx.lineTo(136, ANGLER.y - 16); ctx.lineTo(168, ANGLER.y - 16); ctx.lineTo(176, ANGLER.y + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603a';
  ctx.fillRect(134, ANGLER.y - 20, 36, 7);
  ctx.fillStyle = '#2e6f6a';
  roundRect(ctx, 272, ANGLER.y - 14, 52, 30, 5); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(290, ANGLER.y - 8, 16, 6);

  drawAngler(ctx, G);
}

function drawAngler(ctx, G) {
  const { x, y } = ANGLER;
  const bob = Math.sin(G.t * 2.1) * 2;
  const lean = G.phase === 'fight' ? -7 : G.phase === 'charge' ? G.power * 6 : 0;
  ctx.save();
  ctx.translate(x + lean, y + bob * 0.3);
  // Legs and boots
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-12, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -52); ctx.lineTo(24, 8); ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-26, 6, 26, 10);
  ctx.fillRect(14, 6, 28, 10);
  // Coat
  const coat = ctx.createLinearGradient(0, -130, 0, -40);
  coat.addColorStop(0, '#c65b39');
  coat.addColorStop(1, '#9c3f24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  ctx.quadraticCurveTo(-30, -108, -12, -128);
  ctx.quadraticCurveTo(14, -138, 26, -120);
  ctx.quadraticCurveTo(34, -80, 28, -44);
  ctx.quadraticCurveTo(0, -34, -24, -44);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-3, -122, 6, 74);
  // Scarf
  ctx.fillStyle = '#2e8f86';
  ctx.beginPath();
  ctx.ellipse(4, -128, 19, 9, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -126, 11, 34 + Math.sin(G.t * 3) * 3);
  // Head
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(6, -150, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(15, -152, 3, 0, Math.PI * 2); ctx.fill(); // eye
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(14, -140, 7, 0.25, 1.7); ctx.stroke(); // smile
  ctx.fillStyle = 'rgba(240,140,110,0.55)';
  ctx.beginPath(); ctx.arc(20, -143, 5.5, 0, Math.PI * 2); ctx.fill(); // cheek
  // Hat with a lantern pin
  ctx.fillStyle = '#e8b34b';
  ctx.beginPath(); ctx.ellipse(4, -166, 34, 9, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -166);
  ctx.quadraticCurveTo(-14, -192, 4, -194);
  ctx.quadraticCurveTo(24, -192, 26, -166);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9c3f24';
  ctx.fillRect(-18, -172, 44, 8);
  const pin = ctx.createRadialGradient(24, -178, 1, 24, -178, 16);
  pin.addColorStop(0, 'rgba(255,240,190,1)');
  pin.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = pin;
  ctx.beginPath(); ctx.arc(24, -178, 16, 0, Math.PI * 2); ctx.fill();
  // Arms reaching to the rod grip
  ctx.strokeStyle = '#b34f30';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(16, -112); ctx.quadraticCurveTo(48, -96, 66, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -100); ctx.quadraticCurveTo(38, -78, 54, -62); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(67, -77, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(55, -61, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod, bent by charge and by the fight
  const grip = { x: x + lean + 58, y: y - 66 };
  const tip = rodTip(G);
  ctx.strokeStyle = '#6b4426';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 18);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2, Math.min(grip.y, tip.y) - 26, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 16);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2, Math.min(grip.y, tip.y) - 28, tip.x, tip.y - 1);
  ctx.stroke();
  // Reel
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5c22';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, G) {
  const tip = rodTip(G);
  const b = G.bobber;
  const inWater = G.phase === 'waiting' || G.phase === 'bite';
  const bobY = inWater
    ? WATER_Y + Math.sin(G.t * 3.2) * 3 + (G.phase === 'bite' ? 9 : G.wait && G.wait.nibbling ? 5 : 0)
    : b.y;
  const showBobber = ['flying', 'waiting', 'bite', 'fight'].includes(G.phase);
  // Aim guide while charging
  if (G.phase === 'aim' || G.phase === 'charge') {
    const reach = 0.55 + G.power * 0.75 + G.gear.rod * 0.05;
    const tx = Math.min(1210, Math.max(430, tip.x + (G.aimX - tip.x) * reach + 120 * G.power));
    ctx.save();
    ctx.setLineDash([3, 12]);
    ctx.strokeStyle = 'rgba(255,240,210,0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + tx) / 2, Math.min(tip.y, WATER_Y) - 190 - G.power * 90, tx, WATER_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,209,102,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(tx, WATER_Y + 5, 26 + Math.sin(G.t * 4) * 4, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Line hanging from the tip with the lure
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 16, tip.y + 52, tip.x + 8, tip.y + 86 + Math.sin(G.t * 2.4) * 4);
    ctx.stroke();
    drawBobber(ctx, tip.x + 8, tip.y + 92 + Math.sin(G.t * 2.4) * 4, 0.9);
    return;
  }
  if (!showBobber) return;
  const tension = G.phase === 'fight' && G.fight ? G.fight.tension : 20;
  const sag = Math.max(4, 90 - tension * 1.1);
  ctx.strokeStyle = tension > 82 ? 'rgba(255,150,120,0.95)' : 'rgba(255,255,255,0.8)';
  ctx.lineWidth = tension > 82 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, bobY) + sag * 0.4 - 30, b.x, bobY - 6);
  ctx.stroke();
  if (G.phase !== 'fight') drawBobber(ctx, b.x, bobY, 1);
}

function drawBobber(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
  glow.addColorStop(0, 'rgba(255,220,150,0.55)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2452e';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e6';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-1.6, -17, 3.2, 9);
  ctx.beginPath(); ctx.arc(0, -18, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, G) {
  ctx.save();
  if (G.shake > 0) {
    ctx.translate((Math.random() - 0.5) * G.shake * 9, (Math.random() - 0.5) * G.shake * 7);
  }
  drawSky(ctx, G);
  drawWater(ctx, G);

  // Fish shadows under the surface — read their size and glow before they bite
  for (const sh of G.shadows) {
    drawFish(ctx, sh.species, sh.x, sh.y + Math.sin(sh.phase) * 5, 74 * sh.size, sh.vx >= 0 ? 1 : -1, {
      silhouette: true, wiggle: sh.phase * 2.2,
    });
  }

  // Reeds at the right bank
  ctx.strokeStyle = 'rgba(46,111,99,0.85)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const rx = 1150 + seeded(i + 60) * 120;
    const rh = 90 + seeded(i + 90) * 120;
    const sway = Math.sin(G.t * 1.3 + i) * 9;
    ctx.beginPath();
    ctx.moveTo(rx, H - 30);
    ctx.quadraticCurveTo(rx + sway * 0.4, WATER_Y + 60, rx + sway, WATER_Y + 90 - rh * 0.55);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#7a4a2b';
      ctx.beginPath();
      ctx.ellipse(rx + sway, WATER_Y + 96 - rh * 0.55, 5, 15, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPierAndAngler(ctx, G);

  // The hooked fish: thrashing at the surface, leaping when nearly landed
  if (G.phase === 'fight' && G.fight) {
    const f = G.fight;
    const leapY = Math.sin(Math.min(1, f.leap) * Math.PI) * 92;
    const len = 96 + Math.min(120, f.kg * 13) + f.species.rarity * 9;
    drawFish(ctx, f.species, f.fishX, WATER_Y + 26 - leapY, len, f.dir, {
      wiggle: G.t * 13, glow: f.species.pattern === 'glow', alpha: 0.98,
    });
    if (f.telegraph > 0) {
      text(ctx, '!', f.fishX, WATER_Y - 74 - leapY, 44, '#ff9d7a', 'center', 800);
    }
  }
  if (G.phase === 'bite') {
    const pulse = 1 + Math.sin(G.t * 18) * 0.14;
    ctx.save();
    ctx.translate(G.bobber.x, WATER_Y - 66);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9c3f24';
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, '!', 0, 2, 38, '#7a2d16', 'center', 800);
    ctx.restore();
  }

  drawLineAndBobber(ctx, G);

  // Ripples and splash particles
  for (const r of G.ripples) {
    ctx.strokeStyle = `rgba(220,240,255,${0.55 * (1 - r.life / r.ttl)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of G.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Fireflies over the water at dusk and night
  const ti = timeIndex(G.clock);
  if (ti >= 2) {
    for (let i = 0; i < 22; i++) {
      const fx = 380 + seeded(i + 2100) * 860 + Math.sin(G.t * 0.9 + i * 2.4) * 34;
      const fy = WATER_Y - 30 - seeded(i + 2400) * 170 + Math.cos(G.t * 1.2 + i) * 20;
      const a = 0.25 + 0.65 * Math.abs(Math.sin(G.t * 1.7 + i * 1.9));
      const glow = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, 8);
      glow.addColorStop(0, `rgba(255,240,170,${a})`);
      glow.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  if (G.flash > 0) {
    ctx.fillStyle = `rgba(255,240,200,${G.flash * 0.35})`;
    ctx.fillRect(0, 0, W, H);
  }
}
