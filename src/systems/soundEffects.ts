import { GAME_SKINS } from './skins';
import type { SkinEffectType } from '../types/gameStation';

export type GameSoundEvent =
  | 'ui'
  | 'select'
  | 'move'
  | 'success'
  | 'error'
  | 'reveal'
  | 'flag'
  | 'hint'
  | 'start'
  | 'shoot'
  | 'destroy'
  | 'damage'
  | 'unit'
  | 'win'
  | 'lose';

interface Tone {
  frequency: number;
  duration: number;
  waveform: OscillatorType;
  slideTo?: number;
  delay?: number;
}

interface SkinSoundTheme {
  root: number;
  waveform: OscillatorType;
  scale: number[];
  texture: 'soft' | 'paper' | 'wind' | 'digital' | 'water' | 'metal' | 'fire' | 'space' | 'arcade' | 'plasma';
}

const SOUND_STORAGE_KEY = 'gamestation_sound_enabled_v1';
const SOUND_EFFECT_GAIN_BOOST = 1.8;

const SOUND_SEQUENCES: Record<GameSoundEvent, Tone[]> = {
  ui: [{ frequency: 520, duration: 0.045, waveform: 'sine' }],
  select: [{ frequency: 420, duration: 0.035, waveform: 'triangle' }],
  move: [{ frequency: 610, duration: 0.055, waveform: 'triangle' }],
  success: [
    { frequency: 660, duration: 0.07, waveform: 'sine' },
    { frequency: 880, duration: 0.1, waveform: 'triangle', delay: 0.045 },
  ],
  error: [{ frequency: 220, duration: 0.11, waveform: 'sawtooth', slideTo: 130 }],
  reveal: [{ frequency: 560, duration: 0.07, waveform: 'sine', slideTo: 720 }],
  flag: [{ frequency: 360, duration: 0.08, waveform: 'square', slideTo: 520 }],
  hint: [
    { frequency: 640, duration: 0.09, waveform: 'sine' },
    { frequency: 880, duration: 0.13, waveform: 'sine', delay: 0.06 },
  ],
  start: [
    { frequency: 440, duration: 0.1, waveform: 'triangle' },
    { frequency: 660, duration: 0.13, waveform: 'triangle', delay: 0.07 },
  ],
  shoot: [{ frequency: 880, duration: 0.055, waveform: 'sawtooth', slideTo: 300 }],
  destroy: [
    { frequency: 330, duration: 0.13, waveform: 'triangle', slideTo: 150 },
    { frequency: 660, duration: 0.1, waveform: 'sine', delay: 0.035, slideTo: 440 },
  ],
  damage: [{ frequency: 170, duration: 0.18, waveform: 'sawtooth', slideTo: 75 }],
  unit: [
    { frequency: 523, duration: 0.11, waveform: 'triangle' },
    { frequency: 659, duration: 0.13, waveform: 'triangle', delay: 0.07 },
    { frequency: 784, duration: 0.18, waveform: 'sine', delay: 0.14 },
  ],
  win: [
    { frequency: 523, duration: 0.18, waveform: 'triangle' },
    { frequency: 659, duration: 0.2, waveform: 'triangle', delay: 0.09 },
    { frequency: 784, duration: 0.28, waveform: 'sine', delay: 0.18 },
  ],
  lose: [
    { frequency: 392, duration: 0.16, waveform: 'triangle', slideTo: 330 },
    { frequency: 294, duration: 0.19, waveform: 'triangle', delay: 0.12, slideTo: 247 },
    { frequency: 196, duration: 0.3, waveform: 'sine', delay: 0.24, slideTo: 147 },
  ],
};

const SKIN_SOUND_THEMES: Record<SkinEffectType, SkinSoundTheme> = {
  minimal: { root: 440, waveform: 'sine', scale: [1, 1.25, 1.5, 2], texture: 'soft' },
  'paper-warmth': { root: 349, waveform: 'triangle', scale: [1, 1.2, 1.5, 1.8], texture: 'paper' },
  'emerald-breeze': { root: 392, waveform: 'sine', scale: [1, 1.25, 1.5, 1.875], texture: 'wind' },
  'sunset-aura': { root: 523, waveform: 'triangle', scale: [1, 1.2, 1.5, 1.8], texture: 'soft' },
  'cyber-neon': { root: 659, waveform: 'square', scale: [1, 1.5, 1.75, 2], texture: 'digital' },
  'abyssal-tide': { root: 196, waveform: 'sine', scale: [1, 1.2, 1.5, 1.8], texture: 'water' },
  'royal-gilded': { root: 494, waveform: 'triangle', scale: [1, 1.25, 1.5, 2], texture: 'metal' },
  'aurora-prism': { root: 587, waveform: 'sine', scale: [1, 1.25, 1.5, 1.875], texture: 'wind' },
  'obsidian-ember': { root: 164, waveform: 'sawtooth', scale: [1, 1.2, 1.5, 1.8], texture: 'fire' },
  'nebula-cosmos': { root: 220, waveform: 'sine', scale: [1, 1.2, 1.5, 1.875], texture: 'space' },
  'quantum-holo': { root: 277, waveform: 'triangle', scale: [1, 1.333, 1.667, 2], texture: 'plasma' },
  'mine-radar': { root: 370, waveform: 'sine', scale: [1, 1.25, 1.5, 2], texture: 'digital' },
  'matrix-circuit': { root: 247, waveform: 'square', scale: [1, 1.25, 1.5, 1.875], texture: 'digital' },
  'mine-gold-bunker': { root: 293, waveform: 'triangle', scale: [1, 1.25, 1.5, 2], texture: 'metal' },
  'plasma-core': { root: 185, waveform: 'sawtooth', scale: [1, 1.333, 1.5, 2], texture: 'plasma' },
  'nono-studio': { root: 440, waveform: 'triangle', scale: [1, 1.25, 1.5, 2], texture: 'soft' },
  'nono-blueprint': { root: 330, waveform: 'sine', scale: [1, 1.25, 1.5, 1.875], texture: 'digital' },
  'retro-pixel': { root: 523, waveform: 'square', scale: [1, 1.5, 1.75, 2], texture: 'arcade' },
  'nono-holo-prism': { root: 415, waveform: 'triangle', scale: [1, 1.333, 1.667, 2], texture: 'plasma' },
  'type-interceptor': { root: 440, waveform: 'sawtooth', scale: [1, 1.25, 1.5, 2], texture: 'digital' },
  'type-emerald-wing': { root: 392, waveform: 'triangle', scale: [1, 1.25, 1.5, 1.875], texture: 'wind' },
  'type-solar-phoenix': { root: 587, waveform: 'sawtooth', scale: [1, 1.25, 1.5, 2], texture: 'fire' },
  'type-void-phantom': { root: 311, waveform: 'sine', scale: [1, 1.333, 1.667, 2], texture: 'space' },
};

const RARITY_GAIN: Record<string, number> = {
  dasar: 0.56,
  biasa: 0.78,
  langka: 1.05,
  epik: 1.35,
  legendaris: 1.9,
  mitos: 2.5,
};

type SoundPreferenceListener = (enabled: boolean) => void;
const soundPreferenceListeners = new Set<SoundPreferenceListener>();
let audioContext: AudioContext | null = null;
let soundOutput: GainNode | null = null;
let soundEnabled: boolean | null = null;

export function isSoundEnabled(): boolean {
  if (soundEnabled !== null) return soundEnabled;
  if (typeof window === 'undefined') return true;

  try {
    soundEnabled = window.localStorage.getItem(SOUND_STORAGE_KEY) !== 'false';
  } catch {
    soundEnabled = true;
  }
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch (error) {
      console.warn('Unable to save the sound preference.', error);
    }
  }
  if (audioContext) {
    const output = getSoundOutput(audioContext);
    output.gain.cancelScheduledValues(audioContext.currentTime);
    output.gain.setTargetAtTime(enabled ? 1 : 0, audioContext.currentTime, 0.025);
  }
  soundPreferenceListeners.forEach((listener) => listener(enabled));
}

export function subscribeSoundPreference(listener: SoundPreferenceListener): () => void {
  soundPreferenceListeners.add(listener);
  return () => soundPreferenceListeners.delete(listener);
}

function getAudioContext(): AudioContext | null {
  if (audioContext) return audioContext;
  if (typeof window === 'undefined' || !window.AudioContext) return null;

  try {
    audioContext = new window.AudioContext();
  } catch (error) {
    console.warn('Web Audio is unavailable; game sound effects are disabled.', error);
  }
  return audioContext;
}

function getSoundOutput(context: AudioContext): GainNode {
  if (soundOutput) return soundOutput;
  soundOutput = context.createGain();
  soundOutput.gain.value = isSoundEnabled() ? 1 : 0;
  soundOutput.connect(context.destination);
  return soundOutput;
}

function playTone(
  context: AudioContext,
  tone: Tone,
  when: number,
  volume: number,
  destination: AudioNode = getSoundOutput(context)
): OscillatorNode {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const end = when + tone.duration;

  oscillator.type = tone.waveform;
  oscillator.frequency.setValueAtTime(tone.frequency, when);
  if (tone.slideTo) oscillator.frequency.exponentialRampToValueAtTime(tone.slideTo, end);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + Math.min(0.015, tone.duration / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(when);
  oscillator.stop(end + 0.015);
  oscillator.addEventListener(
    'ended',
    () => {
      oscillator.disconnect();
      gain.disconnect();
    },
    { once: true }
  );
  return oscillator;
}

function playThemeTexture(
  context: AudioContext,
  texture: SkinSoundTheme['texture'],
  when: number,
  volume: number
): void {
  const duration = texture === 'fire' || texture === 'water' ? 0.09 : 0.045;
  const frameCount = Math.ceil(context.sampleRate * duration);
  const buffer = context.createBuffer(1, frameCount, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    const fade = 1 - i / frameCount;
    channel[i] = (Math.random() * 2 - 1) * fade * fade;
  }

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  filter.type = texture === 'metal' ? 'highpass' : texture === 'fire' ? 'lowpass' : 'bandpass';
  filter.frequency.value =
    texture === 'space' ? 620 : texture === 'water' ? 1200 : texture === 'fire' ? 700 : 2600;
  filter.Q.value = texture === 'digital' || texture === 'arcade' ? 2 : 0.7;
  gain.gain.setValueAtTime(volume, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(getSoundOutput(context));
  source.start(when);
  source.stop(when + duration);
  source.addEventListener(
    'ended',
    () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    },
    { once: true }
  );
}

function playSkinAccent(
  context: AudioContext,
  event: GameSoundEvent,
  theme: SkinSoundTheme,
  gain: number
): void {
  const now = context.currentTime;
  const { root, waveform, scale, texture } = theme;
  const notes: Tone[] = [];

  switch (event) {
    case 'select':
      notes.push(
        { frequency: root * scale[1], duration: texture === 'space' ? 0.18 : 0.075, waveform },
        { frequency: root * scale[2], duration: 0.11, waveform: 'sine', delay: 0.085 }
      );
      break;
    case 'success':
    case 'reveal':
      notes.push(
        { frequency: root * scale[1], duration: 0.09, waveform },
        { frequency: root * scale[2], duration: 0.15, waveform: 'sine', delay: 0.045 }
      );
      break;
    case 'unit':
      notes.push(
        { frequency: root, duration: 0.14, waveform },
        { frequency: root * scale[1], duration: 0.16, waveform, delay: 0.07 },
        { frequency: root * scale[2], duration: 0.19, waveform: 'sine', delay: 0.14 },
        { frequency: root * scale[3], duration: 0.28, waveform: 'sine', delay: 0.21 }
      );
      break;
    case 'hint':
    case 'start':
      notes.push(
        { frequency: root, duration: 0.12, waveform },
        { frequency: root * scale[1], duration: 0.15, waveform: 'sine', delay: 0.075 },
        { frequency: root * scale[2], duration: 0.19, waveform: 'sine', delay: 0.15 }
      );
      break;
    case 'shoot':
      notes.push({ frequency: root * 2, duration: 0.045, waveform, slideTo: root * 0.72 });
      break;
    case 'destroy':
      notes.push(
        { frequency: root * scale[2], duration: 0.11, waveform, slideTo: root * 0.75 },
        { frequency: root * scale[3], duration: 0.2, waveform: 'sine', delay: 0.045 }
      );
      break;
    case 'damage':
    case 'error':
    case 'lose':
      notes.push({ frequency: root * 0.5, duration: 0.16, waveform, slideTo: root * 0.38 });
      break;
    case 'win':
      notes.push(
        { frequency: root, duration: 0.19, waveform: 'sine' },
        { frequency: root * scale[2], duration: 0.22, waveform, delay: 0.1 },
        { frequency: root * scale[3], duration: 0.32, waveform: 'sine', delay: 0.2 }
      );
      break;
    case 'flag':
      notes.push({ frequency: root * 0.75, duration: 0.085, waveform, slideTo: root });
      break;
    case 'move':
    case 'ui':
      notes.push({ frequency: root * scale[1], duration: 0.055, waveform });
      break;
  }

  notes.forEach((tone) => playTone(context, tone, now + (tone.delay ?? 0), gain));
  if (event === 'select' || event === 'success' || event === 'unit' || event === 'destroy' || event === 'win') {
    playThemeTexture(
      context,
      texture,
      now + 0.012,
      Math.min(0.008 * SOUND_EFFECT_GAIN_BOOST, gain * 0.24)
    );
  }
}

export function playGameSound(event: GameSoundEvent, skinId?: string): void {
  if (!isSoundEnabled()) return;

  const context = getAudioContext();
  if (!context) return;
  if (context.state === 'suspended') {
    void context.resume().catch((error: unknown) => {
      console.warn('Unable to resume game audio.', error);
    });
  }

  const now = context.currentTime;
  const skin = skinId ? GAME_SKINS.find((item) => item.id === skinId) : undefined;
  const volume =
    (skin ? (event === 'shoot' ? 0.006 : 0.012) : event === 'shoot' ? 0.014 : 0.027) *
    SOUND_EFFECT_GAIN_BOOST;
  for (const tone of SOUND_SEQUENCES[event]) {
    playTone(context, tone, now + (tone.delay ?? 0), volume);
  }

  if (!skin) return;
  const theme = SKIN_SOUND_THEMES[skin.effectType];
  const rarityGain = RARITY_GAIN[skin.rarity] ?? 0.8;
  const eventGain = (event === 'shoot' ? 0.016 : 0.023) * SOUND_EFFECT_GAIN_BOOST;
  playSkinAccent(context, event, theme, eventGain * rarityGain);
  if (
    (event === 'success' || event === 'unit' || event === 'destroy' || event === 'win') &&
    (skin.rarity === 'legendaris' || skin.rarity === 'mitos')
  ) {
    playTone(
      context,
      {
        frequency: theme.root * (skin.rarity === 'mitos' ? 3 : 2),
        duration: skin.rarity === 'mitos' ? 0.32 : 0.24,
        waveform: 'sine',
      },
      now + 0.035,
      eventGain * rarityGain * 0.32
    );
    if (skin.rarity === 'mitos') {
      playTone(
        context,
        { frequency: theme.root * 2.5, duration: 0.3, waveform: 'triangle' },
        now + 0.08,
        eventGain * rarityGain * 0.2
      );
    }
  }
}

export function startSkinAmbience(skinId: string): () => void {
  if (!isSoundEnabled()) return () => {};
  const skin = GAME_SKINS.find((item) => item.id === skinId);
  if (!skin || (skin.rarity !== 'legendaris' && skin.rarity !== 'mitos')) return () => {};

  const context = getAudioContext();
  if (!context) return () => {};
  if (context.state === 'suspended') {
    void context.resume().catch((error: unknown) => {
      console.warn('Unable to resume skin ambience.', error);
    });
  }

  const theme = SKIN_SOUND_THEMES[skin.effectType];
  const master = context.createGain();
  const filter = context.createBiquadFilter();
  const oscillators: OscillatorNode[] = [];
  const now = context.currentTime;
  master.gain.setValueAtTime(0.0001, now);
  const ambientLevel = skin.rarity === 'mitos' ? 0.72 : 0.52;
  master.gain.exponentialRampToValueAtTime(ambientLevel, now + 2.4);
  filter.type = 'lowpass';
  filter.frequency.value = theme.texture === 'space' ? 1050 : 780;
  filter.Q.value = 0.65;
  master.connect(filter);
  filter.connect(getSoundOutput(context));

  const droneRatios = skin.rarity === 'mitos' ? [1, 1.5, 2, 2.5] : [1, 1.5, 2];
  for (const [index, ratio] of droneRatios.entries()) {
    const oscillator = context.createOscillator();
    const voiceGain = context.createGain();
    oscillator.type = index === 1 ? 'sine' : theme.waveform;
    oscillator.frequency.value = theme.root * ratio;
    oscillator.detune.value = index === 0 ? -3 : index === 2 ? 4 : 0;
    voiceGain.gain.value =
      index === 1 ? (skin.rarity === 'mitos' ? 0.014 : 0.012) : index === 3 ? 0.004 : 0.007;
    oscillator.connect(voiceGain);
    voiceGain.connect(master);
    oscillator.start();
    oscillators.push(oscillator);
  }

  let noteIndex = 0;
  const melody = [0, 1, 2, 1, 3, 2, 1, 0];
  const playNote = () => {
    if (context.state !== 'running') return;
    const note = theme.scale[melody[noteIndex % melody.length]];
    const pan = context.createStereoPanner();
    pan.pan.value = Math.sin(noteIndex * 0.8) * 0.55;
    pan.connect(master);
    const noteOscillator = playTone(
      context,
      {
        frequency: theme.root * note * 2,
        duration: theme.texture === 'space' ? 1.35 : 0.82,
        waveform: 'sine',
      },
      context.currentTime,
      skin.rarity === 'mitos' ? 0.025 : 0.018,
      pan
    );
    noteOscillator.addEventListener('ended', () => pan.disconnect(), { once: true });
    noteIndex++;
  };
  playNote();
  const timer = window.setInterval(playNote, theme.texture === 'space' ? 2550 : 2100);

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(timer);
    const stopAt = context.currentTime + 0.35;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0.0001, context.currentTime, 0.08);
    oscillators.forEach((oscillator) => oscillator.stop(stopAt));
    window.setTimeout(() => {
      master.disconnect();
      filter.disconnect();
    }, 500);
  };
}
