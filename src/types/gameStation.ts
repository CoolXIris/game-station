export type PlayableGameId = 'sudoku' | 'minesweeper' | 'nonogram' | 'typing-shooter';

export type SudokuDifficulty = 'mudah' | 'sedang' | 'sulit' | 'ahli' | 'master';

export const DIFFICULTY_ORDER: readonly SudokuDifficulty[] = [
  'mudah',
  'sedang',
  'sulit',
  'ahli',
  'master',
] as const;

export interface DifficultyMeta {
  id: SudokuDifficulty;
  label: string;
  subtitle: string;
  minClues: number;
  maxClues: number;
  accentColor: string;
  requiredPrevious: SudokuDifficulty | null;
}

export type SkinRarity = 'dasar' | 'biasa' | 'langka' | 'epik' | 'legendaris' | 'mitos';

export type SkinEffectType =
  // Sudoku Board Skins
  | 'minimal'
  | 'paper-warmth'
  | 'emerald-breeze'
  | 'sunset-aura'
  | 'cyber-neon'
  | 'abyssal-tide'
  | 'royal-gilded'
  | 'aurora-prism'
  | 'obsidian-ember'
  | 'nebula-cosmos'
  | 'quantum-holo'
  // Minesweeper Grid Skins
  | 'mine-radar'
  | 'matrix-circuit'
  | 'mine-gold-bunker'
  | 'plasma-core'
  // Nonogram Canvas Skins
  | 'nono-studio'
  | 'nono-blueprint'
  | 'retro-pixel'
  | 'nono-holo-prism'
  // TypeBlaster Ship & Laser Skins
  | 'type-interceptor'
  | 'type-emerald-wing'
  | 'type-solar-phoenix'
  | 'type-void-phantom';

export interface GameSkin {
  id: string;
  gameId: PlayableGameId;
  name: string;
  description: string;
  rarity: SkinRarity;
  effectType: SkinEffectType;
  effectLabel: string;
  /** Preview swatch colors [bg, accent, secondary] */
  previewColors: [string, string, string];
  achievementId: string | null;
}

/** Alias kept for backwards compatibility */
export type BoardSkin = GameSkin;

export interface AchievementProgress {
  current: number;
  target: number;
  unlocked: boolean;
}

export interface AchievementDef {
  id: string;
  gameId: PlayableGameId;
  title: string;
  description: string;
  rarity: Exclude<SkinRarity, 'dasar'>;
  skinRewardId: string;
  evaluate: (stats: PlayerStats) => AchievementProgress;
}

export type TypingLanguage = 'id' | 'en' | 'mix';

export type TypingDifficulty = 'kadet' | 'pilot' | 'ace';

export const TYPING_DIFFICULTY_ORDER: readonly TypingDifficulty[] = [
  'kadet',
  'pilot',
  'ace',
] as const;

export interface PlayerStats {
  winsByDifficulty: Record<SudokuDifficulty, number>;
  fastestWinByDifficulty: Record<SudokuDifficulty, number | null>;
  flawlessWinsByDifficulty: Record<SudokuDifficulty, number>;
  noHintWinsByDifficulty: Record<SudokuDifficulty, number>;
  minesweeperWinsByDifficulty: Record<MinesweeperDifficulty, number>;
  minesweeperFastestByDifficulty: Record<MinesweeperDifficulty, number | null>;
  nonogramWinsByTier: Record<NonogramSizeTier, number>;
  nonogramSolvedIds: string[];
  typingWinsByDifficulty: Record<TypingDifficulty, number>;
  typingBestScore: number;
  typingBestWpm: number;
  typingTotalWordsDestroyed: number;
  totalWins: number;
  totalGamesPlayed: number;
  currentWinStreak: number;
  bestWinStreak: number;
}

export interface PlayerProgressState {
  stats: PlayerStats;
  hintTokens: number;
  unlockedAchievements: string[];
  unlockedSkins: string[];
  equippedSkinByGame: Record<PlayableGameId, string>;
}

export interface SudokuCell {
  row: number;
  col: number;
  value: number | null;
  solution: number;
  fixed: boolean;
  notes: number[];
}

export interface SudokuSavedGame {
  difficulty: SudokuDifficulty;
  board: number[][];
  puzzle: number[][];
  solution: number[][];
  notes: number[][][];
  mistakes: number;
  maxMistakes: number;
  hintsUsed: number;
  elapsedSeconds: number;
  status: 'playing' | 'won' | 'lost';
}

export interface GameHubEntry {
  id: string;
  title: string;
  tagline: string;
  description: string;
  status: 'playable' | 'coming-soon';
  badge: string;
  accentGradient: string;
}

export type MinesweeperDifficulty = 'pemula' | 'operasional' | 'elit';

export const MINESWEEPER_ORDER: readonly MinesweeperDifficulty[] = [
  'pemula',
  'operasional',
  'elit',
] as const;

export interface MinesweeperConfig {
  id: MinesweeperDifficulty;
  label: string;
  rows: number;
  cols: number;
  mines: number;
  accentColor: string;
  requiredPrevious: MinesweeperDifficulty | null;
}

export interface MinesweeperCell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
  exploded?: boolean;
}

export type NonogramSizeTier = '5x5' | '8x8' | '10x10';

/** 0 = kosong, 1 = terisi piksel, 2 = tanda silang (X) */
export type NonogramCellMark = 0 | 1 | 2;

export interface NonogramPuzzleDef {
  id: string;
  title: string;
  tier: NonogramSizeTier;
  size: number;
  accentColor: string;
  solution: boolean[][];
}
