/**
 * Little sounds and a reading voice, for small people who can't read yet.
 *
 * Every sound is made on the spot with the Web Audio API (no sound files),
 * so it all works offline. Reading aloud uses the phone's own voice.
 */
import type { ArtSpec } from '../art';
import { ICON } from './icons';

export type SoundPrefs = { sound: boolean; voice: boolean };
const prefs: SoundPrefs = { sound: true, voice: true };

export function setSoundPrefs(p: Partial<SoundPrefs>): void {
  Object.assign(prefs, p);
  if (!prefs.voice && 'speechSynthesis' in window) speechSynthesis.cancel();
}

// ---------------------------------------------------------------------------
// Sound effects

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (!prefs.sound) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null; // no audio here: stay quiet
  }
}

type Tone = {
  type?: OscillatorType;
  f0: number;
  f1?: number;
  at?: number;
  dur: number;
  gain?: number;
  /** Wobble the pitch: [rate Hz, depth Hz]. */
  vibrato?: [number, number];
  /** Pulse the volume: rate Hz (a buzz). */
  tremolo?: number;
  lowpass?: number;
};

function tone(a: AudioContext, t: Tone) {
  const start = a.currentTime + (t.at ?? 0);
  const end = start + t.dur;
  const osc = a.createOscillator();
  osc.type = t.type ?? 'sine';
  osc.frequency.setValueAtTime(t.f0, start);
  if (t.f1) osc.frequency.exponentialRampToValueAtTime(t.f1, end);
  const g = a.createGain();
  const peak = t.gain ?? 0.2;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.02, t.dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  let node: AudioNode = osc;
  if (t.lowpass) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = t.lowpass;
    node.connect(f);
    node = f;
  }
  if (t.vibrato) {
    const lfo = a.createOscillator();
    const depth = a.createGain();
    lfo.frequency.value = t.vibrato[0];
    depth.gain.value = t.vibrato[1];
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(start);
    lfo.stop(end);
  }
  if (t.tremolo) {
    const lfo = a.createOscillator();
    const depth = a.createGain();
    const trem = a.createGain();
    lfo.frequency.value = t.tremolo;
    depth.gain.value = 0.5;
    trem.gain.value = 0.5;
    lfo.connect(depth).connect(trem.gain);
    node.connect(trem);
    node = trem;
    lfo.start(start);
    lfo.stop(end);
  }
  node.connect(g).connect(a.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

function noise(a: AudioContext, at: number, dur: number, gain: number, band: number, q = 1.5) {
  const start = a.currentTime + at;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = band;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(start);
}

const VOICES: Record<string, (a: AudioContext) => void> = {
  buzz: (a) => tone(a, { type: 'sawtooth', f0: 165, f1: 185, dur: 0.55, gain: 0.12, tremolo: 32, lowpass: 1400 }),
  flutter: (a) => {
    for (let i = 0; i < 6; i++) noise(a, i * 0.07, 0.05, 0.35, 900 + i * 40, 2);
  },
  ribbit: (a) => {
    tone(a, { type: 'square', f0: 240, f1: 150, dur: 0.1, gain: 0.12, lowpass: 900 });
    tone(a, { type: 'square', f0: 260, f1: 160, at: 0.15, dur: 0.12, gain: 0.12, lowpass: 900 });
  },
  chirp: (a) => {
    for (let i = 0; i < 3; i++) tone(a, { f0: 2300, f1: 3500, at: i * 0.12, dur: 0.07, gain: 0.12 });
  },
  hoot: (a) => {
    tone(a, { f0: 430, f1: 390, dur: 0.28, gain: 0.25, vibrato: [6, 6] });
    tone(a, { f0: 420, f1: 370, at: 0.38, dur: 0.42, gain: 0.25, vibrato: [6, 6] });
  },
  squeak: (a) => {
    tone(a, { f0: 2600, f1: 3400, dur: 0.07, gain: 0.1 });
    tone(a, { f0: 2700, f1: 3600, at: 0.12, dur: 0.06, gain: 0.1 });
  },
  bloop: (a) => tone(a, { f0: 520, f1: 170, dur: 0.3, gain: 0.25 }),
  bubbles: (a) => {
    for (let i = 0; i < 4; i++) tone(a, { f0: 500 + i * 160, f1: 900 + i * 200, at: i * 0.09, dur: 0.06, gain: 0.18 });
  },
  clicks: (a) => {
    for (let i = 0; i < 5; i++) noise(a, i * 0.07, 0.02, 0.6, 3000, 3);
  },
  pop: (a) => {
    tone(a, { f0: 900, f1: 280, dur: 0.12, gain: 0.25 });
    noise(a, 0, 0.03, 0.3, 2000);
  },
  chime: (a) => {
    tone(a, { type: 'triangle', f0: 1318, dur: 0.5, gain: 0.12 });
    tone(a, { type: 'triangle', f0: 1760, at: 0.12, dur: 0.6, gain: 0.1 });
  },
  giggle: (a) => {
    for (let i = 0; i < 5; i++) tone(a, { type: 'triangle', f0: i % 2 ? 900 + i * 40 : 700 + i * 40, dur: 0.06, at: i * 0.08, gain: 0.15 });
  },
  ooo: (a) => tone(a, { f0: 300, f1: 420, dur: 0.9, gain: 0.16, vibrato: [5, 12] }),
};

function voiceFor(art: ArtSpec): string {
  switch (art.plan) {
    case 'beetle':
    case 'bee':
    case 'dragonfly':
      return 'buzz';
    case 'moth':
      return 'flutter';
    case 'frog':
      return 'ribbit';
    case 'bird':
      return art.owl ? 'hoot' : 'chirp';
    case 'mouse':
      return 'squeak';
    case 'snail':
    case 'slug':
    case 'worm':
    case 'caterpillar':
    case 'newt':
      return 'bloop';
    case 'fish':
    case 'jelly':
      return 'bubbles';
    case 'crab':
    case 'spider':
      return 'clicks';
    case 'mushroom':
      return 'pop';
    case 'flower':
      return 'chime';
    case 'blob':
      return 'giggle';
    case 'wisp':
      return 'ooo';
  }
}

const sparkle = (a: AudioContext, at = 0) => {
  [1568, 2093, 2637, 3136].forEach((f, i) => tone(a, { type: 'triangle', f0: f, at: at + i * 0.07, dur: 0.5, gain: 0.07 }));
};

/** The sound a critter makes: a buzz, a ribbit, a squeak... Mythical ones sparkle too. */
export function critterSound(art: ArtSpec, magic = false): void {
  const a = audio();
  if (!a) return;
  VOICES[voiceFor(art)](a);
  if (magic) sparkle(a, 0.35);
}

/** A happy little tune for finishing a sketch. */
export function jingle(extra = false): void {
  const a = audio();
  if (!a) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(a, { type: 'triangle', f0: f, at: i * 0.09, dur: 0.35, gain: 0.14 }));
  if (extra) sparkle(a, 0.4);
}

/** A crayon going on: a soft pop, a little different every time. */
export function dab(): void {
  const a = audio();
  if (!a) return;
  const f = 500 + Math.random() * 300;
  tone(a, { f0: f, f1: f * 1.6, dur: 0.09, gain: 0.18 });
}

/** Ticking something off. */
export function tick(): void {
  const a = audio();
  if (!a) return;
  tone(a, { type: 'triangle', f0: 784, dur: 0.12, gain: 0.15 });
  tone(a, { type: 'triangle', f0: 1175, at: 0.1, dur: 0.25, gain: 0.15 });
}

/** A fanfare for a sticker or a finished walk. */
export function fanfare(): void {
  const a = audio();
  if (!a) return;
  [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(a, { type: 'triangle', f0: f, at: i * 0.11, dur: i === 5 ? 0.6 : 0.16, gain: 0.15 }));
  sparkle(a, 0.7);
}

// ---------------------------------------------------------------------------
// Reading aloud

let chosen: SpeechSynthesisVoice | null | undefined;

function pickVoice(): SpeechSynthesisVoice | null {
  if (chosen !== undefined) return chosen;
  const all = speechSynthesis.getVoices();
  if (!all.length) return null; // not loaded yet: try again next time
  const lang = (navigator.language || 'en-US').toLowerCase();
  const english = all.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const rank = (v: SpeechSynthesisVoice) =>
    (v.lang.toLowerCase() === lang ? 4 : 0) + (v.localService ? 2 : 0) + (v.default ? 1 : 0);
  chosen = english.sort((a, b) => rank(b) - rank(a))[0] ?? null;
  return chosen;
}

/** Whether this phone can read aloud at all. */
export const canSpeak = () => 'speechSynthesis' in window;

/**
 * Read some text aloud. `auto` is for things read without being asked (a
 * name when you find something), which the Read aloud setting can turn off;
 * pressing a speaker button always reads.
 */
export function speak(text: string, auto = false): void {
  if (!canSpeak() || (auto && !prefs.voice)) return;
  const plain = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(plain);
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? 'en-US';
  u.rate = 0.92;
  u.pitch = 1.08;
  speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  if (canSpeak()) speechSynthesis.cancel();
}

/** A round speaker button; give it the text to read in data-say. */
export const sayButton = (text: string, label = 'Read aloud', icon = ICON.speaker) =>
  canSpeak()
    ? `<button type="button" class="say" data-say="${text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" aria-label="${label}">${icon}</button>`
    : '';

/** Wire up every speaker button inside an element. */
export function wireSayButtons(root: HTMLElement): void {
  root.querySelectorAll<HTMLButtonElement>('button.say').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      speak(b.dataset.say ?? '');
    }),
  );
}
