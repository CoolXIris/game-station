import type { AchievementDef, PlayerStats } from '../types/gameStation';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-easy-win',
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
    title: 'Legenda Abadi',
    description: 'Selesaikan Sudoku tingkat Master sebanyak 10 kali untuk meraih skin Mitos.',
    rarity: 'mitos',
    skinRewardId: 'quantum-holo',
    evaluate: (stats: PlayerStats) => {
      const current = Math.min(stats.winsByDifficulty.master, 10);
      return { current, target: 10, unlocked: stats.winsByDifficulty.master >= 10 };
    },
  },
  {
    id: 'minesweeper-3-wins',
    title: 'Penjinak Ranjau',
    description: 'Menangkan permainan Minesweeper Cyber sebanyak 3 kali pada tingkat apa saja.',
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
    id: 'nonogram-5-puzzles',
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
    id: 'minesweeper-elite-win',
    title: 'Komandan Sektor Elit',
    description: 'Taklukkan papan Minesweeper Cyber tingkat Elit (16×16) minimal 1 kali.',
    rarity: 'legendaris',
    skinRewardId: 'plasma-core',
    evaluate: (stats: PlayerStats) => {
      const wins = stats.minesweeperWinsByDifficulty.elit;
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
  const skinSet = new Set<string>(['minimal-studio']);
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
