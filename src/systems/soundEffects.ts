import { GAME_SKINS } from './skins';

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
  | 'win'
  | 'lose';

interface Tone {
  frequency: number;
  duration: number;
  waveform: OscillatorType;
  slideTo?: number;
  delay?: number;
}

interface SkinTone {
  frequency: number;
  waveform: OscillatorType;
}

const SOUND_STORAGE_KEY = 'gamestation_sound_enabled_v1';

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

const SKIN_TONES: Record<string, SkinTone> = {
  'cyber-neon': { frequency: 920, waveform: 'square' },
  'abyssal-tide': { frequency: 392, waveform: 'sine' },
  'royal-gilded': { frequency: 740, waveform: 'triangle' },
  'aurora-prism': { frequency: 880, waveform: 'sine' },
  'obsidian-ember': { frequency: 246, waveform: 'sawtooth' },
  'nebula-cosmos': { frequency: 523, waveform: 'sine' },
  'quantum-holo': { frequency: 1046, waveform: 'triangle' },
  'mine-gold-bunker': { frequency: 698, waveform: 'triangle' },
  'plasma-core': { frequency: 988, waveform: 'sawtooth' },
  'retro-pixel': { frequency: 784, waveform: 'square' },
  'nono-holo-prism': { frequency: 1174, waveform: 'sine' },
  'type-solar-phoenix': { frequency: 587, waveform: 'sawtooth' },
  'type-void-phantom': { frequency: 1318, waveform: 'sine' },
};

let audioContext: AudioContext | null = null;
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
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch (error) {
    console.warn('Unable to save the sound preference.', error);
  }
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

function playTone(
  context: AudioContext,
  tone: Tone,
  when: number,
  volume: number
): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const end = when + tone.duration;

  oscillator.type = tone.waveform;
  oscillator.frequency.setValueAtTime(tone.frequency, when);
  if (tone.slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(tone.slideTo, end);
  }

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + Math.min(0.012, tone.duration / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(when);
  oscillator.stop(end + 0.01);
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
  const skinTone = skin ? SKIN_TONES[skin.effectType] : undefined;
  const isHighRarity = skin?.rarity === 'epik' ||
    skin?.rarity === 'legendaris' ||
    skin?.rarity === 'mitos';

  for (const tone of SOUND_SEQUENCES[event]) {
    playTone(context, tone, now + (tone.delay ?? 0), event === 'shoot' ? 0.018 : 0.035);
  }

  if (
    skinTone &&
    isHighRarity &&
    (event === 'success' || event === 'destroy' || event === 'win' || event === 'hint')
  ) {
    playTone(
      context,
      { frequency: skinTone.frequency, duration: 0.16, waveform: skinTone.waveform },
      now + 0.025,
      0.025
    );
  }
}
