import type {
  MinesweeperCell,
  MinesweeperConfig,
  MinesweeperDifficulty,
  PlayerStats,
} from '../../types/gameStation';
import { MINESWEEPER_ORDER } from '../../types/gameStation';

export const MINESWEEPER_CONFIGS: Record<MinesweeperDifficulty, MinesweeperConfig> = {
  pemula: {
    id: 'pemula',
    label: 'Pemula (9×9)',
    rows: 9,
    cols: 9,
    mines: 10,
    accentColor: '#10b981',
    requiredPrevious: null,
  },
  operasional: {
    id: 'operasional',
    label: 'Operasional (12×12)',
    rows: 12,
    cols: 12,
    mines: 24,
    accentColor: '#06b6d4',
    requiredPrevious: 'pemula',
  },
  elit: {
    id: 'elit',
    label: 'Elit (16×16)',
    rows: 16,
    cols: 16,
    mines: 42,
    accentColor: '#f43f5e',
    requiredPrevious: 'operasional',
  },
};

export function isMinesweeperUnlocked(
  difficulty: MinesweeperDifficulty,
  stats: PlayerStats
): boolean {
  const req = MINESWEEPER_CONFIGS[difficulty].requiredPrevious;
  if (!req) return true;
  return (stats.minesweeperWinsByDifficulty[req] ?? 0) >= 1;
}

export function getNewlyUnlockedMinesweeperDifficulty(
  prevStats: PlayerStats,
  nextStats: PlayerStats
): MinesweeperDifficulty | null {
  for (const diff of MINESWEEPER_ORDER) {
    if (!isMinesweeperUnlocked(diff, prevStats) && isMinesweeperUnlocked(diff, nextStats)) {
      return diff;
    }
  }
  return null;
}

export function createEmptyMinesweeperBoard(rows: number, cols: number): MinesweeperCell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  );
}

function cloneBoard(board: MinesweeperCell[][]): MinesweeperCell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

function getNeighbors(rows: number, cols: number, r: number, c: number): Array<[number, number]> {
  const res: Array<[number, number]> = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        res.push([nr, nc]);
      }
    }
  }
  return res;
}

export function placeMinesSafely(
  board: MinesweeperCell[][],
  mineCount: number,
  safeRow: number,
  safeCol: number
): MinesweeperCell[][] {
  const rows = board.length;
  const cols = board[0].length;
  const next = cloneBoard(board);

  const candidates: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1) continue;
      candidates.push([r, c]);
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const actualMines = Math.min(mineCount, candidates.length);
  for (let i = 0; i < actualMines; i++) {
    const [mr, mc] = candidates[i];
    next[mr][mc].isMine = true;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].isMine) continue;
      let count = 0;
      for (const [nr, nc] of getNeighbors(rows, cols, r, c)) {
        if (next[nr][nc].isMine) count++;
      }
      next[r][c].adjacentMines = count;
    }
  }

  return next;
}

function checkWin(board: MinesweeperCell[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && !cell.isRevealed) return false;
    }
  }
  return true;
}

function revealAllMines(board: MinesweeperCell[][], explodedRow: number, explodedCol: number): void {
  for (const row of board) {
    for (const cell of row) {
      if (cell.isMine) {
        cell.isRevealed = true;
        if (cell.row === explodedRow && cell.col === explodedCol) {
          cell.exploded = true;
        }
      }
    }
  }
}

export function revealMinesweeperCell(
  board: MinesweeperCell[][],
  row: number,
  col: number
): { nextBoard: MinesweeperCell[][]; hitMine: boolean; won: boolean } {
  const next = cloneBoard(board);
  const target = next[row][col];

  if (target.isRevealed || target.isFlagged) {
    return { nextBoard: next, hitMine: false, won: checkWin(next) };
  }

  if (target.isMine) {
    revealAllMines(next, row, col);
    return { nextBoard: next, hitMine: true, won: false };
  }

  const rows = next.length;
  const cols = next[0].length;
  const queue: Array<[number, number]> = [[row, col]];

  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;
    const cell = next[cr][cc];
    if (cell.isRevealed || cell.isFlagged || cell.isMine) continue;
    cell.isRevealed = true;

    if (cell.adjacentMines === 0) {
      for (const [nr, nc] of getNeighbors(rows, cols, cr, cc)) {
        if (!next[nr][nc].isRevealed && !next[nr][nc].isFlagged && !next[nr][nc].isMine) {
          queue.push([nr, nc]);
        }
      }
    }
  }

  const won = checkWin(next);
  if (won) {
    // Auto-flag remaining mines on win
    for (const r of next) {
      for (const c of r) {
        if (c.isMine) c.isFlagged = true;
      }
    }
  }

  return { nextBoard: next, hitMine: false, won };
}

export function chordRevealMinesweeperCell(
  board: MinesweeperCell[][],
  row: number,
  col: number
): { nextBoard: MinesweeperCell[][]; hitMine: boolean; won: boolean } {
  const target = board[row][col];
  if (!target.isRevealed || target.adjacentMines === 0) {
    return { nextBoard: board, hitMine: false, won: false };
  }

  const rows = board.length;
  const cols = board[0].length;
  const neighbors = getNeighbors(rows, cols, row, col);
  const flaggedCount = neighbors.filter(([nr, nc]) => board[nr][nc].isFlagged).length;

  if (flaggedCount !== target.adjacentMines) {
    return { nextBoard: board, hitMine: false, won: false };
  }

  let current = cloneBoard(board);
  for (const [nr, nc] of neighbors) {
    if (!current[nr][nc].isFlagged && !current[nr][nc].isRevealed) {
      const res = revealMinesweeperCell(current, nr, nc);
      current = res.nextBoard;
      if (res.hitMine) return { nextBoard: current, hitMine: true, won: false };
      if (res.won) return { nextBoard: current, hitMine: false, won: true };
    }
  }

  return { nextBoard: current, hitMine: false, won: checkWin(current) };
}

export function toggleMinesweeperFlag(
  board: MinesweeperCell[][],
  row: number,
  col: number
): MinesweeperCell[][] {
  if (board[row][col].isRevealed) return board;
  const next = cloneBoard(board);
  next[row][col].isFlagged = !next[row][col].isFlagged;
  return next;
}

export function countMinesweeperFlags(board: MinesweeperCell[][]): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.isFlagged) count++;
    }
  }
  return count;
}
