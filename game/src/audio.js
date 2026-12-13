// Tiny synthesized lake sounds: no files, just oscillators and filtered
// noise. Everything stays silent until the player's first click or key.

let ctx = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur);
}

function splashNoise(dur = 0.25, gain = 0.1) {
  if (!ctx) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start();
}

export const sound = {
  cast()  { tone(520, 0.35, "sine", 0.05, 180); },
  plop()  { tone(300, 0.18, "sine", 0.1, 90); splashNoise(0.18, 0.05); },
  nibble(){ tone(760, 0.07, "triangle", 0.05); },
  bite()  { tone(980, 0.12, "square", 0.06); setTimeout(() => tone(1240, 0.14, "square", 0.06), 90); },
  hook()  { splashNoise(0.3, 0.12); tone(220, 0.2, "triangle", 0.09, 420); },
  surge() { splashNoise(0.4, 0.14); },
  snap()  { tone(1400, 0.08, "sawtooth", 0.08, 300); },
  catch() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.09), i * 95)); },
  coin()  { tone(1320, 0.1, "triangle", 0.07); setTimeout(() => tone(1760, 0.16, "triangle", 0.07), 70); },
  deny()  { tone(180, 0.16, "square", 0.05); },
};
