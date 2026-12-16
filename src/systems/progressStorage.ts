import { getNewlyUnlockedMinesweeperDifficulty } from '../games/minesweeper/engine';
import { getNewlyUnlockedDifficulty } from '../games/sudoku/engine';
import {
  DIFFICULTY_ORDER,
  type AchievementDef,
  type GameSkin,
  type MinesweeperDifficulty,
  type NonogramSizeTier,
  type PlayableGameId,
  type PlayerProgressState,
  type PlayerStats,
  type SudokuDifficulty,
  type SudokuSavedGame,
  type TypingDifficulty,
} from '../types/gameStation';
import { evaluateAchievements } from './achievements';
import { DEFAULT_SKIN_BY_GAME, getSkinById } from './skins';

const PROGRESS_STORAGE_KEY = 'gamestation_player_progress_v1';
const SUDOKU_SAVE_KEY = 'gamestation_sudoku_active_v1';

export function createInitialStats(): PlayerStats {
  return {
    winsByDifficulty: {
      mudah: 0,
      sedang: 0,
      sulit: 0,
      ahli: 0,
      master: 0,
    },
    fastestWinByDifficulty: {
      mudah: null,
      sedang: null,
      sulit: null,
      ahli: null,
      master: null,
    },
    flawlessWinsByDifficulty: {
      mudah: 0,
      sedang: 0,
      sulit: 0,
      ahli: 0,
      master: 0,
    },
    noHintWinsByDifficulty: {
      mudah: 0,
      sedang: 0,
      sulit: 0,
      ahli: 0,
      master: 0,
    },
    minesweeperWinsByDifficulty: {
      pemula: 0,
      operasional: 0,
      elit: 0,
    },
    minesweeperFastestByDifficulty: {
      pemula: null,
      operasional: null,
      elit: null,
    },
    nonogramWinsByTier: {
      '5x5': 0,
      '8x8': 0,
      '10x10': 0,
    },
    nonogramSolvedIds: [],
    typingWinsByDifficulty: {
      kadet: 0,
      pilot: 0,
      ace: 0,
    },
    typingBestScore: 0,
    typingBestWpm: 0,
    typingTotalWordsDestroyed: 0,
    totalWins: 0,
    totalGamesPlayed: 0,
    currentWinStreak: 0,
    bestWinStreak: 0,
  };
}

export function createInitialPlayerProgress(): PlayerProgressState {
  return {
    stats: createInitialStats(),
    hintTokens: 0,
    unlockedAchievements: [],
    unlockedSkins: Object.values(DEFAULT_SKIN_BY_GAME),
    equippedSkinByGame: { ...DEFAULT_SKIN_BY_GAME },
  };
}

export function loadPlayerProgress(): PlayerProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialPlayerProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgressState> & {
      equippedSkinId?: string;
    };
    const base = createInitialPlayerProgress();

    const mergedStats: PlayerStats = {
      ...base.stats,
      ...parsed.stats,
      winsByDifficulty: {
        ...base.stats.winsByDifficulty,
        ...(parsed.stats?.winsByDifficulty ?? {}),
      },
      fastestWinByDifficulty: {
        ...base.stats.fastestWinByDifficulty,
        ...(parsed.stats?.fastestWinByDifficulty ?? {}),
      },
      flawlessWinsByDifficulty: {
        ...base.stats.flawlessWinsByDifficulty,
        ...(parsed.stats?.flawlessWinsByDifficulty ?? {}),
      },
      noHintWinsByDifficulty: {
        ...base.stats.noHintWinsByDifficulty,
        ...(parsed.stats?.noHintWinsByDifficulty ?? {}),
      },
      minesweeperWinsByDifficulty: {
        ...base.stats.minesweeperWinsByDifficulty,
        ...(parsed.stats?.minesweeperWinsByDifficulty ?? {}),
      },
      minesweeperFastestByDifficulty: {
        ...base.stats.minesweeperFastestByDifficulty,
        ...(parsed.stats?.minesweeperFastestByDifficulty ?? {}),
      },
      nonogramWinsByTier: {
        ...base.stats.nonogramWinsByTier,
        ...(parsed.stats?.nonogramWinsByTier ?? {}),
      },
      nonogramSolvedIds: Array.isArray(parsed.stats?.nonogramSolvedIds)
        ? parsed.stats.nonogramSolvedIds
        : [],
      typingWinsByDifficulty: {
        ...base.stats.typingWinsByDifficulty,
        ...(parsed.stats?.typingWinsByDifficulty ?? {}),
      },
    };
    const savedHintTokens = parsed.hintTokens;
    const hintTokens =
      typeof savedHintTokens === 'number' &&
      Number.isSafeInteger(savedHintTokens) &&
      savedHintTokens >= 0
        ? savedHintTokens
        : 0;

    const evaluated = evaluateAchievements(mergedStats, parsed.unlockedAchievements ?? []);
    const unlockedSkins = Array.from(
      new Set([
        ...Object.values(DEFAULT_SKIN_BY_GAME),
        ...(parsed.unlockedSkins ?? []),
        ...evaluated.allUnlockedSkinIds,
      ])
    );

    const parsedEquipped: Partial<Record<PlayableGameId, string>> =
      parsed.equippedSkinByGame ?? {};
    const legacySudokuSkin =
      parsed.equippedSkinId &&
      unlockedSkins.includes(parsed.equippedSkinId) &&
      getSkinById(parsed.equippedSkinId).gameId === 'sudoku'
        ? parsed.equippedSkinId
        : DEFAULT_SKIN_BY_GAME.sudoku;

    const equippedSkinByGame: Record<PlayableGameId, string> = {
      sudoku:
        parsedEquipped.sudoku &&
        unlockedSkins.includes(parsedEquipped.sudoku) &&
        getSkinById(parsedEquipped.sudoku).gameId === 'sudoku'
          ? parsedEquipped.sudoku
          : legacySudokuSkin,
      minesweeper:
        parsedEquipped.minesweeper &&
        unlockedSkins.includes(parsedEquipped.minesweeper) &&
        getSkinById(parsedEquipped.minesweeper).gameId === 'minesweeper'
          ? parsedEquipped.minesweeper
          : DEFAULT_SKIN_BY_GAME.minesweeper,
      nonogram:
        parsedEquipped.nonogram &&
        unlockedSkins.includes(parsedEquipped.nonogram) &&
        getSkinById(parsedEquipped.nonogram).gameId === 'nonogram'
          ? parsedEquipped.nonogram
          : DEFAULT_SKIN_BY_GAME.nonogram,
      'typing-shooter':
        parsedEquipped['typing-shooter'] &&
        unlockedSkins.includes(parsedEquipped['typing-shooter']) &&
        getSkinById(parsedEquipped['typing-shooter']).gameId === 'typing-shooter'
          ? parsedEquipped['typing-shooter']
          : DEFAULT_SKIN_BY_GAME['typing-shooter'],
    };

    return {
      stats: mergedStats,
      hintTokens,
      unlockedAchievements: evaluated.allUnlockedIds,
      unlockedSkins,
      equippedSkinByGame,
    };
  } catch {
    return createInitialPlayerProgress();
  }
}

export function savePlayerProgress(state: PlayerProgressState): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface WinOutcome {
  nextState: PlayerProgressState;
  newlyUnlockedDifficulty: SudokuDifficulty | null;
  newlyUnlockedAchievements: AchievementDef[];
  newlyUnlockedSkins: GameSkin[];
  hintTokensEarned: number;
}

export interface MinesweeperWinOutcome {
  nextState: PlayerProgressState;
  newlyUnlockedDifficulty: MinesweeperDifficulty | null;
  newlyUnlockedAchievements: AchievementDef[];
  newlyUnlockedSkins: GameSkin[];
}

export interface NonogramWinOutcome {
  nextState: PlayerProgressState;
  newlyUnlockedAchievements: AchievementDef[];
  newlyUnlockedSkins: GameSkin[];
}

export interface TypingOutcome {
  nextState: PlayerProgressState;
  newlyUnlockedDifficulty: TypingDifficulty | null;
  newlyUnlockedAchievements: AchievementDef[];
  newlyUnlockedSkins: GameSkin[];
}

function finalizeWinState(
  currentState: PlayerProgressState,
  nextStats: PlayerStats
): {
  nextState: PlayerProgressState;
  newlyUnlockedAchievements: AchievementDef[];
  newlyUnlockedSkins: GameSkin[];
} {
  const evalResult = evaluateAchievements(nextStats, currentState.unlockedAchievements);

  const prevSkinsSet = new Set(currentState.unlockedSkins);
  const nextSkinsSet = new Set([
    ...currentState.unlockedSkins,
    ...evalResult.allUnlockedSkinIds,
  ]);
  const newlyUnlockedSkins = Array.from(nextSkinsSet)
    .filter((id) => !prevSkinsSet.has(id))
    .map((id) => getSkinById(id));

  return {
    nextState: {
      ...currentState,
      stats: nextStats,
      unlockedAchievements: evalResult.allUnlockedIds,
      unlockedSkins: Array.from(nextSkinsSet),
    },
    newlyUnlockedAchievements: evalResult.newlyUnlockedAchievements,
    newlyUnlockedSkins,
  };
}

export function recordSudokuWin(
  currentState: PlayerProgressState,
  result: {
    difficulty: SudokuDifficulty;
    durationSeconds: number;
    mistakes: number;
    hintsUsed: number;
  }
): WinOutcome {
  const prevStats = currentState.stats;
  const { difficulty, durationSeconds, mistakes, hintsUsed } = result;
  const hintTokensEarned = DIFFICULTY_ORDER.indexOf(difficulty) + 1;

  const prevFastest = prevStats.fastestWinByDifficulty[difficulty];
  const nextFastest =
    prevFastest === null ? durationSeconds : Math.min(prevFastest, durationSeconds);

  const nextWinStreak = prevStats.currentWinStreak + 1;
  const nextStats: PlayerStats = {
    ...prevStats,
    winsByDifficulty: {
      ...prevStats.winsByDifficulty,
      [difficulty]: prevStats.winsByDifficulty[difficulty] + 1,
    },
    fastestWinByDifficulty: {
      ...prevStats.fastestWinByDifficulty,
      [difficulty]: nextFastest,
    },
    flawlessWinsByDifficulty: {
      ...prevStats.flawlessWinsByDifficulty,
      [difficulty]:
        prevStats.flawlessWinsByDifficulty[difficulty] + (mistakes === 0 ? 1 : 0),
    },
    noHintWinsByDifficulty: {
      ...prevStats.noHintWinsByDifficulty,
      [difficulty]:
        prevStats.noHintWinsByDifficulty[difficulty] + (hintsUsed === 0 ? 1 : 0),
    },
    totalWins: prevStats.totalWins + 1,
    totalGamesPlayed: prevStats.totalGamesPlayed + 1,
    currentWinStreak: nextWinStreak,
    bestWinStreak: Math.max(prevStats.bestWinStreak, nextWinStreak),
  };

  const newlyUnlockedDifficulty = getNewlyUnlockedDifficulty(prevStats, nextStats);
  const finalized = finalizeWinState(currentState, nextStats);

  return {
    ...finalized,
    nextState: {
      ...finalized.nextState,
      hintTokens: (currentState.hintTokens ?? 0) + hintTokensEarned,
    },
    newlyUnlockedDifficulty,
    hintTokensEarned,
  };
}

export function spendSudokuHintToken(
  currentState: PlayerProgressState
): PlayerProgressState | null {
  if (currentState.hintTokens <= 0) return null;
  return { ...currentState, hintTokens: currentState.hintTokens - 1 };
}

export function recordMinesweeperWin(
  currentState: PlayerProgressState,
  result: {
    difficulty: MinesweeperDifficulty;
    durationSeconds: number;
  }
): MinesweeperWinOutcome {
  const prevStats = currentState.stats;
  const { difficulty, durationSeconds } = result;
  const prevFastest = prevStats.minesweeperFastestByDifficulty[difficulty];
  const nextFastest =
    prevFastest === null ? durationSeconds : Math.min(prevFastest, durationSeconds);
  const nextWinStreak = prevStats.currentWinStreak + 1;

  const nextStats: PlayerStats = {
    ...prevStats,
    minesweeperWinsByDifficulty: {
      ...prevStats.minesweeperWinsByDifficulty,
      [difficulty]: prevStats.minesweeperWinsByDifficulty[difficulty] + 1,
    },
    minesweeperFastestByDifficulty: {
      ...prevStats.minesweeperFastestByDifficulty,
      [difficulty]: nextFastest,
    },
    totalWins: prevStats.totalWins + 1,
    totalGamesPlayed: prevStats.totalGamesPlayed + 1,
    currentWinStreak: nextWinStreak,
    bestWinStreak: Math.max(prevStats.bestWinStreak, nextWinStreak),
  };

  const newlyUnlockedDifficulty = getNewlyUnlockedMinesweeperDifficulty(prevStats, nextStats);
  const finalized = finalizeWinState(currentState, nextStats);

  return {
    ...finalized,
    newlyUnlockedDifficulty,
  };
}

export function recordNonogramWin(
  currentState: PlayerProgressState,
  result: {
    puzzleId: string;
    tier: NonogramSizeTier;
  }
): NonogramWinOutcome {
  const prevStats = currentState.stats;
  const nextWinStreak = prevStats.currentWinStreak + 1;
  const solvedIds = prevStats.nonogramSolvedIds.includes(result.puzzleId)
    ? prevStats.nonogramSolvedIds
    : [...prevStats.nonogramSolvedIds, result.puzzleId];

  const nextStats: PlayerStats = {
    ...prevStats,
    nonogramWinsByTier: {
      ...prevStats.nonogramWinsByTier,
      [result.tier]: prevStats.nonogramWinsByTier[result.tier] + 1,
    },
    nonogramSolvedIds: solvedIds,
    totalWins: prevStats.totalWins + 1,
    totalGamesPlayed: prevStats.totalGamesPlayed + 1,
    currentWinStreak: nextWinStreak,
    bestWinStreak: Math.max(prevStats.bestWinStreak, nextWinStreak),
  };

  return finalizeWinState(currentState, nextStats);
}

export function recordTypingRun(
  currentState: PlayerProgressState,
  result: {
    difficulty: TypingDifficulty;
    won: boolean;
    score: number;
    wpm: number;
    wordsDestroyed: number;
  }
): TypingOutcome {
  const prevStats = currentState.stats;
  const nextWinStreak = result.won ? prevStats.currentWinStreak + 1 : 0;
  const wasPilotLocked = prevStats.typingWinsByDifficulty.kadet === 0;
  const wasAceLocked = prevStats.typingWinsByDifficulty.pilot === 0;

  const nextTypingWins = {
    ...prevStats.typingWinsByDifficulty,
    ...(result.won
      ? { [result.difficulty]: prevStats.typingWinsByDifficulty[result.difficulty] + 1 }
      : {}),
  };

  let newlyUnlockedDifficulty: TypingDifficulty | null = null;
  if (wasPilotLocked && nextTypingWins.kadet >= 1) {
    newlyUnlockedDifficulty = 'pilot';
  } else if (wasAceLocked && nextTypingWins.pilot >= 1) {
    newlyUnlockedDifficulty = 'ace';
  }

  const nextStats: PlayerStats = {
    ...prevStats,
    typingWinsByDifficulty: nextTypingWins,
    typingBestScore: Math.max(prevStats.typingBestScore, result.score),
    typingBestWpm: Math.max(prevStats.typingBestWpm, result.wpm),
    typingTotalWordsDestroyed:
      prevStats.typingTotalWordsDestroyed + result.wordsDestroyed,
    totalWins: prevStats.totalWins + (result.won ? 1 : 0),
    totalGamesPlayed: prevStats.totalGamesPlayed + 1,
    currentWinStreak: nextWinStreak,
    bestWinStreak: Math.max(prevStats.bestWinStreak, nextWinStreak),
  };

  const finalized = finalizeWinState(currentState, nextStats);
  return {
    ...finalized,
    newlyUnlockedDifficulty,
  };
}

export function recordSudokuLoss(currentState: PlayerProgressState): PlayerProgressState {
  return {
    ...currentState,
    stats: {
      ...currentState.stats,
      totalGamesPlayed: currentState.stats.totalGamesPlayed + 1,
      currentWinStreak: 0,
    },
  };
}

export function loadActiveSudokuGame(): SudokuSavedGame | null {
  try {
    const raw = localStorage.getItem(SUDOKU_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SudokuSavedGame;
    if (!parsed || !Array.isArray(parsed.board) || parsed.board.length !== 9) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveSudokuGame(game: SudokuSavedGame): void {
  try {
    localStorage.setItem(SUDOKU_SAVE_KEY, JSON.stringify(game));
  } catch {
    // Ignore storage errors
  }
}

export function clearActiveSudokuGame(): void {
  try {
    localStorage.removeItem(SUDOKU_SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}
