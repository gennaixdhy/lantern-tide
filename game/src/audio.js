// Tiny WebAudio synth: every sound in Lantern Tide is made here, no audio files.

let ctx = null;
let master = null;
export let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, vol = 0.15, filterFreq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  cast() { noise(0.35, 0.12, 2400); tone(700, 0.3, 'sine', 0.05, 180); },
  splash(big = false) { noise(big ? 0.5 : 0.3, big ? 0.3 : 0.18, 700); tone(220, 0.25, 'sine', 0.08, 70); },
  nibble() { tone(520, 0.09, 'triangle', 0.1, 380); },
  bite() { tone(880, 0.14, 'square', 0.08); tone(1320, 0.2, 'square', 0.08, null, 0.09); },
  hook(perfect) {
    tone(perfect ? 1046 : 784, 0.16, 'triangle', 0.16);
    tone(perfect ? 1568 : 1046, 0.24, 'triangle', 0.14, null, 0.08);
  },
  reelTick() { tone(1900 + Math.random() * 500, 0.03, 'square', 0.025); },
  strain() { tone(140, 0.2, 'sawtooth', 0.05, 110); },
  snap() { noise(0.18, 0.25, 3200); tone(900, 0.3, 'sawtooth', 0.08, 120); },
  escape() { tone(500, 0.4, 'sine', 0.12, 180); noise(0.3, 0.12, 600, 0.05); },
  catchFish(rarity) {
    const base = [523, 587, 659, 784, 880][Math.min(4, rarity)] || 523;
    [0, 4, 7, 12].forEach((step, i) => {
      tone(base * Math.pow(2, step / 12), 0.32, 'triangle', 0.16, null, i * 0.09);
    });
    if (rarity >= 3) tone(base * 2, 0.6, 'sine', 0.12, null, 0.4);
  },
  coin() { tone(1568, 0.1, 'square', 0.05); tone(2093, 0.22, 'square', 0.05, null, 0.07); },
  buy() { sfx.coin(); tone(784, 0.18, 'triangle', 0.12, null, 0.05); },
  quest() { [659, 784, 988].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, null, i * 0.1)); },
  ui() { tone(660, 0.06, 'triangle', 0.06); },
  denied() { tone(220, 0.18, 'square', 0.06, 180); },
};
