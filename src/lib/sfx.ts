// Procedural Web Audio SFX — no assets, no network.
// Call sfx.unlock() from a user gesture once to enable audio on mobile Safari.

let ctx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
  }
  return ctx;
}

function tone(freqs: number[], step = 0.08, type: OscillatorType = "sine", vol = 0.12) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  if (c.state === "suspended") c.resume().catch(() => {});
  const now = c.currentTime;
  freqs.forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    const t0 = now + i * step;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + step);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + step + 0.05);
  });
}

function noise(duration = 0.25, vol = 0.08) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const buffer = c.createBuffer(1, c.sampleRate * duration, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(g);
  g.connect(c.destination);
  src.start();
}

export const sfx = {
  setMuted(v: boolean) { muted = v; },
  isMuted() { return muted; },
  unlock() { const c = getCtx(); if (c?.state === "suspended") c.resume().catch(() => {}); },
  click() { tone([600], 0.04, "square", 0.08); },
  coin() { tone([880, 1320], 0.07, "triangle", 0.14); },
  correct() { tone([523, 659, 784, 1046], 0.08, "sine", 0.12); },
  wrong() { tone([220, 165], 0.12, "sawtooth", 0.12); },
  chest() { tone([440, 554, 659, 880, 1108, 1320], 0.08, "triangle", 0.13); noise(0.4, 0.05); },
  win() { tone([523, 659, 784, 1046, 1318, 1568], 0.09, "sine", 0.14); },
  levelUp() { tone([392, 523, 659, 784, 1046], 0.1, "triangle", 0.14); },
  buzz() { tone([120], 0.15, "sawtooth", 0.1); },
  pop() { tone([760, 520], 0.05, "triangle", 0.12); },
};
