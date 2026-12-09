import type { DifficultyMeta, PlayerStats, SudokuDifficulty } from '../../types/gameStation';
import { DIFFICULTY_ORDER } from '../../types/gameStation';

export const DIFFICULTY_CONFIG: Record<SudokuDifficulty, DifficultyMeta> = {
  mudah: {
    id: 'mudah',
    label: 'Mudah',
    subtitle: 'Cocok untuk pemanasan & memahami pola dasar',
    minClues: 44,
    maxClues: 48,
    accentColor: '#22c55e',
    requiredPrevious: null,
  },
  sedang: {
    id: 'sedang',
    label: 'Sedang',
    subtitle: 'Butuh ketelitian membaca baris, kolom & kotak',
    minClues: 36,
    maxClues: 40,
    accentColor: '#3b82f6',
    requiredPrevious: 'mudah',
  },
  sulit: {
    id: 'sulit',
    label: 'Sulit',
    subtitle: 'Eliminasi kandidat & teknik catatan sangat membantu',
    minClues: 30,
    maxClues: 33,
    accentColor: '#f59e0b',
    requiredPrevious: 'sedang',
  },
  ahli: {
    id: 'ahli',
    label: 'Ahli',
    subtitle: 'Petunjuk minim, uji logika deduktif tingkat tinggi',
    minClues: 25,
    maxClues: 28,
    accentColor: '#ec4899',
    requiredPrevious: 'sulit',
  },
  master: {
    id: 'master',
    label: 'Master',
    subtitle: 'Tantangan tertinggi untuk ahli Sudoku sejati',
    minClues: 21,
    maxClues: 24,
    accentColor: '#a855f7',
    requiredPrevious: 'ahli',
  },
};

export function isDifficultyUnlocked(
  difficulty: SudokuDifficulty,
  stats: PlayerStats
): boolean {
  const meta = DIFFICULTY_CONFIG[difficulty];
  if (!meta.requiredPrevious) return true;
  return (stats.winsByDifficulty[meta.requiredPrevious] ?? 0) >= 1;
}

export function getUnlockedDifficulties(stats: PlayerStats): SudokuDifficulty[] {
  return DIFFICULTY_ORDER.filter((diff) => isDifficultyUnlocked(diff, stats));
}

export function getNewlyUnlockedDifficulty(
  prevStats: PlayerStats,
  nextStats: PlayerStats
): SudokuDifficulty | null {
  for (const diff of DIFFICULTY_ORDER) {
    if (!isDifficultyUnlocked(diff, prevStats) && isDifficultyUnlocked(diff, nextStats)) {
      return diff;
    }
  }
  return null;
}

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCandidates(grid: number[][], row: number, col: number): number[] {
  const used = new Uint8Array(10);
  for (let i = 0; i < 9; i++) {
    used[grid[row][i]] = 1;
    used[grid[i][col]] = 1;
  }
  const boxR = Math.floor(row / 3) * 3;
  const boxC = Math.floor(col / 3) * 3;
  for (let r = boxR; r < boxR + 3; r++) {
    for (let c = boxC; c < boxC + 3; c++) {
      used[grid[r][c]] = 1;
    }
  }
  const res: number[] = [];
  for (let n = 1; n <= 9; n++) {
    if (!used[n]) res.push(n);
  }
  return res;
}

function findBestEmptyCell(grid: number[][]): { row: number; col: number; candidates: number[] } | null {
  let best: { row: number; col: number; candidates: number[] } | null = null;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const candidates = getCandidates(grid, r, c);
        if (candidates.length === 0) {
          return { row: r, col: c, candidates };
        }
        if (!best || candidates.length < best.candidates.length) {
          best = { row: r, col: c, candidates };
          if (candidates.length === 1) return best;
        }
      }
    }
  }
  return best;
}

function fillFullGrid(grid: number[][]): boolean {
  const cell = findBestEmptyCell(grid);
  if (!cell) return true;
  if (cell.candidates.length === 0) return false;

  const digits = shuffle(cell.candidates);
  for (const num of digits) {
    grid[cell.row][cell.col] = num;
    if (fillFullGrid(grid)) return true;
    grid[cell.row][cell.col] = 0;
  }
  return false;
}

export function countSolutions(grid: number[][], limit = 2): number {
  const working = cloneGrid(grid);
  let count = 0;

  function backtrack(): boolean {
    const cell = findBestEmptyCell(working);
    if (!cell) {
      count++;
      return count >= limit;
    }
    if (cell.candidates.length === 0) return false;

    for (const num of cell.candidates) {
      working[cell.row][cell.col] = num;
      const stop = backtrack();
      working[cell.row][cell.col] = 0;
      if (stop) return true;
    }
    return false;
  }

  backtrack();
  return count;
}

export function generateSudokuPuzzle(difficulty: SudokuDifficulty): {
  puzzle: number[][];
  solution: number[][];
  clues: number;
} {
  const meta = DIFFICULTY_CONFIG[difficulty];
  const targetClues =
    meta.minClues + Math.floor(Math.random() * (meta.maxClues - meta.minClues + 1));

  // Try a couple of seeds if Master/Ahli hits a local uniqueness floor slightly above target
  let bestPuzzle: number[][] | null = null;
  let bestSolution: number[][] | null = null;
  let bestClues = 81;

  const maxAttempts = difficulty === 'master' || difficulty === 'ahli' ? 4 : 2;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = Array.from({ length: 9 }, () => Array(9).fill(0));
    fillFullGrid(solution);

    const puzzle = cloneGrid(solution);
    const positions = shuffle(
      Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9] as const)
    );

    let clues = 81;
    for (const [r, c] of positions) {
      if (clues <= targetClues) break;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;

      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[r][c] = backup;
      } else {
        clues--;
      }
    }

    if (clues < bestClues) {
      bestClues = clues;
      bestPuzzle = puzzle;
      bestSolution = solution;
    }
    if (clues <= meta.maxClues) break;
  }

  return {
    puzzle: bestPuzzle!,
    solution: bestSolution!,
    clues: bestClues,
  };
}

export function isValidPlacement(grid: number[][], row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === num) return false;
    if (i !== row && grid[i][col] === num) return false;
  }
  const boxR = Math.floor(row / 3) * 3;
  const boxC = Math.floor(col / 3) * 3;
  for (let r = boxR; r < boxR + 3; r++) {
    for (let c = boxC; c < boxC + 3; c++) {
      if ((r !== row || c !== col) && grid[r][c] === num) return false;
    }
  }
  return true;
}

export function isBoardSolved(board: number[][], solution: number[][]): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

export function getDigitCounts(board: number[][]): Record<number, number> {
  const counts: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
  };
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val >= 1 && val <= 9) counts[val]++;
    }
  }
  return counts;
}

export function createEmptyNotes(): number[][][] {
  return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));
}

export function getCompletedUnitsForCell(
  board: number[][],
  solution: number[][],
  row: number,
  col: number
): { rowDone: boolean; colDone: boolean; boxDone: boolean } {
  let rowDone = true;
  let colDone = true;
  for (let i = 0; i < 9; i++) {
    if (board[row][i] !== solution[row][i]) rowDone = false;
    if (board[i][col] !== solution[i][col]) colDone = false;
  }

  let boxDone = true;
  const boxR = Math.floor(row / 3) * 3;
  const boxC = Math.floor(col / 3) * 3;
  for (let r = boxR; r < boxR + 3; r++) {
    for (let c = boxC; c < boxC + 3; c++) {
      if (board[r][c] !== solution[r][c]) boxDone = false;
    }
  }

  return { rowDone, colDone, boxDone };
}
