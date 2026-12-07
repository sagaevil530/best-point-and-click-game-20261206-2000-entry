// Sound: every effect and the music are synthesised with WebAudio, so the
// game ships no audio files and makes no network request. The context is
// created on the first user gesture; until then every call is a safe no-op.
let ctx = null;
let master = null;
let musicGain = null;
let musicTimer = null;
let musicStep = 0;
let enabled = true;

// A slow harbour lullaby: Am7 - Fmaj7 - Cmaj7 - G6, one chord a bar, with a
// music-box arpeggio wandering over the chord tones. The pattern is fixed,
// so the music is the same on every playthrough.
const CHORDS = [
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [130.81, 196.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 329.63],
];
const ARP_STEPS = [0, 2, 1, 3, 2, 0, 3, 1];

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.16;
  musicGain.connect(master);
}

export function setSoundEnabled(on) {
  enabled = on;
  if (master) master.gain.value = on ? 0.5 : 0;
}

function tone(freq, startAt, dur, type, vol, dest) {
  if (!ctx || !enabled) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(vol, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
  osc.connect(gain);
  gain.connect(dest || master);
  osc.start(startAt);
  osc.stop(startAt + dur + 0.05);
}

function noiseBurst(startAt, dur, vol, lowFreq) {
  if (!ctx || !enabled) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(startAt);
}

export const sfx = {
  click() {
    if (!ctx) return;
    tone(660, ctx.currentTime, 0.07, 'triangle', 0.25);
  },
  step() {
    if (!ctx) return;
    noiseBurst(ctx.currentTime, 0.05, 0.08, 900);
  },
  pickup() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone(523.25, t, 0.12, 'sine', 0.3);
    tone(783.99, t + 0.09, 0.18, 'sine', 0.3);
  },
  strike() {
    if (!ctx) return;
    const t = ctx.currentTime;
    noiseBurst(t, 0.12, 0.25, 5200);
    tone(1244.5, t + 0.05, 0.1, 'square', 0.08);
  },
  lanternLit() {
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.11, 0.5, 'sine', 0.28));
  },
  doorCreak() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone(98, t, 0.9, 'sawtooth', 0.06);
    tone(147, t + 0.15, 0.7, 'sawtooth', 0.05);
    noiseBurst(t, 0.5, 0.05, 500);
  },
  foghorn() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone(110, t, 1.4, 'sine', 0.35);
    tone(165, t, 1.4, 'sine', 0.12);
  },
  win() {
    if (!ctx) return;
    const t = ctx.currentTime;
    [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.13, 0.7, 'triangle', 0.25));
  },
};

function scheduleMusicBar() {
  if (!ctx || !musicGain) return;
  const bar = CHORDS[Math.floor(musicStep / 8) % CHORDS.length];
  const stepInBar = musicStep % 8;
  const now = ctx.currentTime;
  // Soft pad: the chord's root and fifth, held for the bar.
  if (stepInBar === 0) {
    tone(bar[0] / 2, now, 3.4, 'sine', 0.5, musicGain);
    tone(bar[2] / 2, now, 3.4, 'sine', 0.35, musicGain);
  }
  // Music-box note on this step.
  const note = bar[ARP_STEPS[stepInBar]] * 2;
  tone(note, now + 0.02, 0.9, 'sine', 0.5, musicGain);
  musicStep++;
}

export function startMusic() {
  ensureAudio();
  if (!ctx || musicTimer) return;
  musicStep = 0;
  scheduleMusicBar();
  // One eighth-note step every 430 ms; the timer only schedules, the
  // WebAudio clock keeps the notes themselves in time.
  musicTimer = window.setInterval(scheduleMusicBar, 430);
}

export function stopMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
