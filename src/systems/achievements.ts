import type { AchievementDef, PlayableGameId, PlayerStats } from '../types/gameStation';
import { DEFAULT_SKIN_BY_GAME } from './skins';

export const ACHIEVEMENTS: AchievementDef[] = [
  // ========================
  // SUDOKU ACHIEVEMENTS
  // ========================
  {
    id: 'first-easy-win',
    gameId: 'sudoku',
    title: 'Langkah Pertama',
    description: 'Selesaikan permainan Sudoku tingkat Mudah sebanyak 1 kali.',
    rarity: 'biasa',
    skinRewardId: 'classic-ivory',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.mudah, 1);
      return { current, target: 1, unlocked: current >= 1 };
    },
  },
  {
    id: 'easy-veteran',
    gameId: 'sudoku',
    title: 'Pemanasan Tuntas',
    description: 'Selesaikan Sudoku tingkat Mudah sebanyak 5 kali.',
    rarity: 'langka',
    skinRewardId: 'emerald-zen',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.mudah, 5);
      return { current, target: 5, unlocked: stats.winsByDifficulty.mudah >= 5 };
    },
  },
  {
    id: 'speed-runner',
    gameId: 'sudoku',
    title: 'Kecepatan Kilat',
    description: 'Menangkan Sudoku tingkat Sedang atau lebih tinggi dalam waktu di bawah 4 menit (240 detik).',
    rarity: 'langka',
    skinRewardId: 'sunset-vapor',
    evaluate: (stats: PlayerStats) => {
      const candidates = [
        stats.fastestWinByDifficulty.sedang,
        stats.fastestWinByDifficulty.sulit,
        stats.fastestWinByDifficulty.ahli,
        stats.fastestWinByDifficulty.master,
      ].filter((t): t is number => t !== null);
      const best = candidates.length > 0 ? Math.min(...candidates) : null;
      const unlocked = best !== null && best < 240;
      return { current: unlocked ? 1 : 0, target: 1, unlocked };
    },
  },
  {
    id: 'medium-master-10',
    gameId: 'sudoku',
    title: 'Penguasa Tengah',
    description: 'Mainkan dan selesaikan Sudoku tingkat Sedang sebanyak 10 kali.',
    rarity: 'epik',
    skinRewardId: 'cyber-neon',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.sedang, 10);
      return { current, target: 10, unlocked: stats.winsByDifficulty.sedang >= 10 };
    },
  },
  {
    id: 'hard-conqueror-5',
    gameId: 'sudoku',
    title: 'Penakluk Sulit',
    description: 'Selesaikan Sudoku tingkat Sulit sebanyak 5 kali.',
    rarity: 'epik',
    skinRewardId: 'abyssal-tide',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.sulit, 5);
      return { current, target: 5, unlocked: stats.winsByDifficulty.sulit >= 5 };
    },
  },
  {
    id: 'flawless-hard',
    gameId: 'sudoku',
    title: 'Pikiran Tajam',
    description: 'Menangkan Sudoku tingkat Sulit atau lebih tinggi tanpa membuat satu pun kesalahan.',
    rarity: 'epik',
    skinRewardId: 'royal-gilded',
    evaluate: (stats: PlayerStats) => {
      const totalFlawless =
        stats.flawlessWinsByDifficulty.sulit +
        stats.flawlessWinsByDifficulty.ahli +
        stats.flawlessWinsByDifficulty.master;
      const current = Math.min(totalFlawless, 1);
      return { current, target: 1, unlocked: totalFlawless >= 1 };
    },
  },
  {
    id: 'expert-conqueror-5',
    gameId: 'sudoku',
    title: 'Ahli Strategi',
    description: 'Selesaikan Sudoku tingkat Ahli sebanyak 5 kali.',
    rarity: 'legendaris',
    skinRewardId: 'aurora-prism',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.ahli, 5);
      return { current, target: 5, unlocked: stats.winsByDifficulty.ahli >= 5 };
    },
  },
  {
    id: 'no-hint-expert',
    gameId: 'sudoku',
    title: 'Mandiri Mutlak',
    description: 'Menangkan Sudoku tingkat Ahli atau Master tanpa menggunakan Petunjuk sama sekali.',
    rarity: 'legendaris',
    skinRewardId: 'obsidian-ember',
    evaluate: (stats: PlayerStats) => {
      const count =
        stats.noHintWinsByDifficulty.ahli + stats.noHintWinsByDifficulty.master;
      const current = Math.min(count, 1);
      return { current, target: 1, unlocked: count >= 1 };
    },
  },
  {
    id: 'master-first-win',
    gameId: 'sudoku',
    title: 'Sang Grandmaster',
    description: 'Selesaikan tantangan tertinggi Sudoku tingkat Master sebanyak 1 kali.',
    rarity: 'legendaris',
    skinRewardId: 'nebula-cosmos',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.master, 1);
      return { current, target: 1, unlocked: stats.winsByDifficulty.master >= 1 };
    },
  },
  {
    id: 'master-legend-10',
    gameId: 'sudoku',
    title: 'Legenda Abadi',
    description: 'Selesaikan Sudoku tingkat Master sebanyak 10 kali untuk meraih skin Mitos.',
    rarity: 'mitos',
    skinRewardId: 'quantum-holo',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.master, 10);
      return { current, target: 10, unlocked: stats.winsByDifficulty.master >= 10 };
    },
  },

  // ========================
  // MINESWEEPER ACHIEVEMENTS
  // ========================
  {
    id: 'minesweeper-3-wins',
    gameId: 'minesweeper',
    title: 'Penjinak Ranjau',
    description: 'Menangkan permainan Minesweeper Cyber sebanyak 3 kali pada sektor apa saja.',
    rarity: 'langka',
    skinRewardId: 'matrix-circuit',
    evaluate: (stats: PlayerStats) => {
      const total =
        stats.minesweeperWinsByDifficulty.pemula +
        stats.minesweeperWinsByDifficulty.operasional +
        stats.minesweeperWinsByDifficulty.elit;
      return { current: Math.min(total, 3), target: 3, unlocked: total >= 3 };
    },
  },
  {
    id: 'minesweeper-operasional-win',
    gameId: 'minesweeper',
    title: 'Spesialis Operasional',
    description: 'Menangkan Minesweeper Cyber sektor Operasional (12×12) minimal 1 kali.',
    rarity: 'epik',
    skinRewardId: 'mine-gold-bunker',
    evaluate: (stats: PlayerStats) => {
      const wins = stats.minesweeperWinsByDifficulty.operasional;
      return { current: Math.min(wins, 1), target: 1, unlocked: wins >= 1 };
    },
  },
  {
    id: 'minesweeper-elite-win',
    gameId: 'minesweeper',
    title: 'Komandan Sektor Elit',
    description: 'Taklukkan papan Minesweeper Cyber sektor Elit (16×16) minimal 1 kali.',
    rarity: 'legendaris',
    skinRewardId: 'plasma-core',
    evaluate: (stats: PlayerStats) => {
      const wins = stats.minesweeperWinsByDifficulty.elit;
      return { current: Math.min(wins, 1), target: 1, unlocked: wins >= 1 };
    },
  },

  // ========================
  // NONOGRAM ACHIEVEMENTS
  // ========================
  {
    id: 'nonogram-2-puzzles',
    gameId: 'nonogram',
    title: 'Arsitek Grid',
    description: 'Selesaikan 2 puzzle Nonogram Pixel berbeda.',
    rarity: 'langka',
    skinRewardId: 'nono-blueprint',
    evaluate: (stats: PlayerStats) => {
      const count = stats.nonogramSolvedIds.length;
      return { current: Math.min(count, 2), target: 2, unlocked: count >= 2 };
    },
  },
  {
    id: 'nonogram-5-puzzles',
    gameId: 'nonogram',
    title: 'Seniman Piksel',
    description: 'Selesaikan 5 puzzle Nonogram Pixel berbeda untuk membuka tema Retro Arcade.',
    rarity: 'epik',
    skinRewardId: 'retro-pixel',
    evaluate: (stats: PlayerStats) => {
      const count = stats.nonogramSolvedIds.length;
      return { current: Math.min(count, 5), target: 5, unlocked: count >= 5 };
    },
  },
  {
    id: 'nonogram-10x10-master',
    gameId: 'nonogram',
    title: 'Maestro Piksel 10×10',
    description: 'Selesaikan Nonogram Pixel ukuran 10×10 sebanyak 3 kali.',
    rarity: 'legendaris',
    skinRewardId: 'nono-holo-prism',
    evaluate: (stats: PlayerStats) => {
      const wins = stats.nonogramWinsByTier['10x10'];
      return { current: Math.min(wins, 3), target: 3, unlocked: wins >= 3 };
    },
  },

  // ========================
  // TYPEBLASTER ACHIEVEMENTS
  // ========================
  {
    id: 'typing-first-win',
    gameId: 'typing-shooter',
    title: 'Penembak Jitu',
    description: 'Selesaikan misi TypeBlaster Cyber tingkat Kadet atau hancurkan total 40 kata.',
    rarity: 'langka',
    skinRewardId: 'type-emerald-wing',
    evaluate: (stats: PlayerStats) => {
      const wonKadet =
        stats.typingWinsByDifficulty.kadet +
        stats.typingWinsByDifficulty.pilot +
        stats.typingWinsByDifficulty.ace;
      const unlocked = wonKadet >= 1 || stats.typingTotalWordsDestroyed >= 40;
      const current = wonKadet >= 1 ? 40 : Math.min(stats.typingTotalWordsDestroyed, 40);
      return { current, target: 40, unlocked };
    },
  },
  {
    id: 'typing-pilot-win',
    gameId: 'typing-shooter',
    title: 'Pilot Api Surya',
    description: 'Menangkan misi TypeBlaster Cyber tingkat Pilot atau capai kecepatan 50 WPM.',
    rarity: 'epik',
    skinRewardId: 'type-solar-phoenix',
    evaluate: (stats: PlayerStats) => {
      const wonPilot =
        stats.typingWinsByDifficulty.pilot + stats.typingWinsByDifficulty.ace >= 1;
      const unlocked = wonPilot || stats.typingBestWpm >= 50;
      return { current: unlocked ? 1 : 0, target: 1, unlocked };
    },
  },
  {
    id: 'typing-ace-win',
    gameId: 'typing-shooter',
    title: 'Legenda Ketik Ace',
    description: 'Taklukkan misi tertinggi TypeBlaster Cyber tingkat Ace untuk membuka Phantom Kuantum.',
    rarity: 'legendaris',
    skinRewardId: 'type-void-phantom',
    evaluate: (stats: PlayerStats) => {
      const wins = stats.typingWinsByDifficulty.ace;
      return { current: Math.min(wins, 1), target: 1, unlocked: wins >= 1 };
    },
  },
];

export function evaluateAchievements(
  stats: PlayerStats,
  alreadyUnlocked: string[]
): {
  newlyUnlockedAchievements: AchievementDef[];
  allUnlockedIds: string[];
  allUnlockedSkinIds: string[];
} {
  const unlockedSet = new Set(alreadyUnlocked);
  const newlyUnlockedAchievements: AchievementDef[] = [];

  for (const ach of ACHIEVEMENTS) {
    const progress = ach.evaluate(stats);
    if (progress.unlocked && !unlockedSet.has(ach.id)) {
      unlockedSet.add(ach.id);
      newlyUnlockedAchievements.push(ach);
    }
  }

  const allUnlockedIds = Array.from(unlockedSet);
  const skinSet = new Set<string>(Object.values(DEFAULT_SKIN_BY_GAME));
  for (const ach of ACHIEVEMENTS) {
    if (unlockedSet.has(ach.id)) {
      skinSet.add(ach.skinRewardId);
    }
  }

  return {
    newlyUnlockedAchievements,
    allUnlockedIds,
    allUnlockedSkinIds: Array.from(skinSet),
  };
}

export function getAchievementsForGame(gameId: PlayableGameId): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => a.gameId === gameId);
}
