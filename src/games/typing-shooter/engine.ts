import type { PlayerStats, TypingDifficulty, TypingLanguage } from '../../types/gameStation';
import { TYPING_DIFFICULTY_ORDER } from '../../types/gameStation';
import { pickWord, type WordTier } from './words';

export const TYPING_WAVE_BREAK_MS = 5000;
const TYPED_ENEMY_SPEED_MULTIPLIER = 0.28;

export interface TypingDifficultyConfig {
  id: TypingDifficulty;
  label: string;
  subtitle: string;
  targetWaves: number;
  baseSpeed: number;
  spawnIntervalMs: number;
  accentColor: string;
  requiredPrevious: TypingDifficulty | null;
}

export const TYPING_DIFFICULTY_CONFIGS: Record<TypingDifficulty, TypingDifficultyConfig> = {
  kadet: {
    id: 'kadet',
    label: 'Kadet',
    subtitle: '5 Gelombang • Kecepatan santai untuk melatih akurasi',
    targetWaves: 5,
    baseSpeed: 34,
    spawnIntervalMs: 2100,
    accentColor: '#38bdf8',
    requiredPrevious: null,
  },
  pilot: {
    id: 'pilot',
    label: 'Pilot',
    subtitle: '7 Gelombang • Gelombang lebih padat & kapal penjelajah',
    targetWaves: 7,
    baseSpeed: 46,
    spawnIntervalMs: 1650,
    accentColor: '#f59e0b',
    requiredPrevious: 'kadet',
  },
  ace: {
    id: 'ace',
    label: 'Ace',
    subtitle: '9 Gelombang • Refleks cepat & Boss Dreadnought di akhir',
    targetWaves: 9,
    baseSpeed: 58,
    spawnIntervalMs: 1320,
    accentColor: '#f43f5e',
    requiredPrevious: 'pilot',
  },
};

export function isTypingDifficultyUnlocked(
  difficulty: TypingDifficulty,
  stats: PlayerStats
): boolean {
  const req = TYPING_DIFFICULTY_CONFIGS[difficulty].requiredPrevious;
  if (!req) return true;
  return (stats.typingWinsByDifficulty[req] ?? 0) >= 1;
}

export function getUnlockedTypingDifficulties(stats: PlayerStats): TypingDifficulty[] {
  return TYPING_DIFFICULTY_ORDER.filter((d) => isTypingDifficultyUnlocked(d, stats));
}

export type EnemyShipClass = 'scout' | 'cruiser' | 'dreadnought';

export interface TypingEnemy {
  id: number;
  word: string;
  typedIndex: number;
  x: number;
  y: number;
  vx: number;
  speed: number;
  shipClass: EnemyShipClass;
  hitFlash: number;
}

export function getEnemyFallSpeed(enemy: TypingEnemy): number {
  return enemy.speed * (enemy.typedIndex > 0 ? TYPED_ENEMY_SPEED_MULTIPLIER : 1);
}

export function addTypingActiveTime(
  elapsedMs: number,
  deltaMs: number,
  hasActiveWords: boolean
): number {
  return hasActiveWords ? elapsedMs + deltaMs : elapsedMs;
}

export interface EnemyWavePlan {
  totalEnemies: number;
  spawnIntervalMs: number;
}

export function getWavePlan(difficulty: TypingDifficulty, wave: number): EnemyWavePlan {
  const cfg = TYPING_DIFFICULTY_CONFIGS[difficulty];
  if (difficulty === 'pilot' && wave >= 5) {
    const lateWave = Math.min(wave - 5, 2);
    return {
      totalEnemies: 5 + wave * 2,
      spawnIntervalMs: 1900 + lateWave * 250,
    };
  }

  const totalEnemies = 5 + wave * 2 + (difficulty === 'ace' ? 2 : 0);
  const spawnIntervalMs = Math.max(700, cfg.spawnIntervalMs - (wave - 1) * 95);
  return { totalEnemies, spawnIntervalMs };
}

export function createEnemyForWave(
  id: number,
  wave: number,
  difficulty: TypingDifficulty,
  language: TypingLanguage,
  arenaWidth: number,
  activeEnemies: TypingEnemy[],
  isBoss = false
): TypingEnemy {
  const cfg = TYPING_DIFFICULTY_CONFIGS[difficulty];
  const avoid = new Set(activeEnemies.map((e) => e.word[0].toLowerCase()));

  let tier: WordTier = 'short';
  let shipClass: EnemyShipClass = 'scout';
  let speedMult = 1;

  if (isBoss) {
    tier = 'long';
    shipClass = 'dreadnought';
    speedMult = 0.62;
  } else {
    const roll = Math.random();
    if (wave >= 5 && roll > 0.65) {
      tier = 'long';
      shipClass = 'cruiser';
      speedMult = 0.78;
    } else if (wave >= 2 && roll > 0.35) {
      tier = 'medium';
      shipClass = 'cruiser';
      speedMult = 0.88;
    }
  }

  if (difficulty === 'pilot' && wave >= 5) speedMult *= 0.82;

  const word = pickWord(language, tier, avoid);
  const margin = Math.min(110, arenaWidth * 0.16);
  const x = margin + Math.random() * Math.max(80, arenaWidth - margin * 2);
  const speed = (cfg.baseSpeed + (wave - 1) * 4.2) * speedMult;
  const vx = (Math.random() - 0.5) * 18;

  return {
    id,
    word,
    typedIndex: 0,
    x,
    y: -26,
    vx,
    speed,
    shipClass,
    hitFlash: 0,
  };
}

export function findTargetEnemyForChar(
  enemies: TypingEnemy[],
  lockedId: number | null,
  char: string
): TypingEnemy | null {
  const normalized = char.toLowerCase();

  if (lockedId !== null) {
    const locked = enemies.find((e) => e.id === lockedId);
    if (locked && locked.word[locked.typedIndex]?.toLowerCase() === normalized) {
      return locked;
    }
    // While locked onto a word that isn't finished, ignore mismatched keys
    if (locked && locked.typedIndex < locked.word.length) {
      return null;
    }
  }

  // Pick closest enemy (highest y) whose first letter matches
  const matching = enemies
    .filter((e) => e.word[e.typedIndex]?.toLowerCase() === normalized)
    .sort((a, b) => b.y - a.y);

  return matching[0] ?? null;
}

export function calculateWpm(correctChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 1 || correctChars <= 0) return 0;
  return Math.round(correctChars / 5 / (elapsedSeconds / 60));
}
