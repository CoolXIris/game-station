import { describe, expect, it, vi } from 'vitest';
import {
  createEmptyMinesweeperBoard,
  isMinesweeperUnlocked,
  placeMinesSafely,
  revealMinesweeperCell,
} from '../games/minesweeper/engine';
import {
  computeLineClue,
  computeNonogramClues,
  isNonogramSolved,
  NONOGRAM_PUZZLES,
} from '../games/nonogram/engine';
import {
  advanceUltimateWordProgress,
  addTypingActiveTime,
  createEnemyForWave,
  getEnemyFallSpeed,
  getWavePlan,
  getUltimateLevelForCombo,
  synchronizeUltimateTarget,
  TYPING_WAVE_BREAK_MS,
  ULTIMATE_SLOW_DURATION_MS,
  ULTIMATE_SLOW_MULTIPLIER,
  ULTIMATE_LEVEL_ONE_COMBO,
  ULTIMATE_LEVEL_TWO_COMBO,
  type TypingEnemy,
} from '../games/typing-shooter/engine';
import {
  countSolutions,
  DIFFICULTY_CONFIG,
  generateSudokuPuzzle,
  getUnlockedDifficulties,
  isBoardSolved,
  isDifficultyUnlocked,
  isValidPlacement,
} from '../games/sudoku/engine';
import { ACHIEVEMENTS } from '../systems/achievements';
import { getSkinById } from '../systems/skins';
import {
  createInitialPlayerProgress,
  createInitialStats,
  loadPlayerProgress,
  recordMinesweeperWin,
  recordNonogramWin,
  recordSudokuWin,
  recordTypingRun,
  spendSudokuHintToken,
} from '../systems/progressStorage';
import { DIFFICULTY_ORDER } from '../types/gameStation';

describe('Sudoku Engine', () => {
  it('generates valid puzzles with unique solutions across all 5 difficulties', () => {
    for (const diff of DIFFICULTY_ORDER) {
      const { puzzle, solution, clues } = generateSudokuPuzzle(diff);
      expect(puzzle).toHaveLength(9);
      expect(solution).toHaveLength(9);

      // Solution must be complete and valid
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const val = solution[r][c];
          expect(val).toBeGreaterThanOrEqual(1);
          expect(val).toBeLessThanOrEqual(9);
          expect(isValidPlacement(solution, r, c, val)).toBe(true);
          if (puzzle[r][c] !== 0) {
            expect(puzzle[r][c]).toBe(val);
          }
        }
      }

      expect(isBoardSolved(solution, solution)).toBe(true);
      expect(countSolutions(puzzle, 2)).toBe(1);
      expect(clues).toBeGreaterThanOrEqual(DIFFICULTY_CONFIG[diff].minClues);
      expect(clues).toBeLessThanOrEqual(81);
    }
  });
});

describe('Sequential Difficulty Progression', () => {
  it('awards hint tokens according to the completed Sudoku difficulty and spends them one at a time', () => {
    let state = createInitialPlayerProgress();
    const rewards = [1, 2, 3, 4, 5];

    for (const [index, difficulty] of DIFFICULTY_ORDER.entries()) {
      const outcome = recordSudokuWin(state, {
        difficulty,
        durationSeconds: 180,
        mistakes: 0,
        hintsUsed: 0,
      });
      expect(outcome.hintTokensEarned).toBe(rewards[index]);
      state = outcome.nextState;
    }

    expect(state.hintTokens).toBe(15);
    state = spendSudokuHintToken(state)!;
    expect(state.hintTokens).toBe(14);
    expect(spendSudokuHintToken({ ...state, hintTokens: 0 })).toBeNull();
  });

  it('requires completing each difficulty before unlocking the next', () => {
    let state = createInitialPlayerProgress();

    expect(getUnlockedDifficulties(state.stats)).toEqual(['mudah']);
    expect(isDifficultyUnlocked('sedang', state.stats)).toBe(false);

    // Win Mudah -> unlocks Sedang
    const easyWin = recordSudokuWin(state, {
      difficulty: 'mudah',
      durationSeconds: 180,
      mistakes: 0,
      hintsUsed: 0,
    });
    state = easyWin.nextState;
    expect(easyWin.newlyUnlockedDifficulty).toBe('sedang');
    expect(getUnlockedDifficulties(state.stats)).toEqual(['mudah', 'sedang']);

    // Win Sedang -> unlocks Sulit
    const medWin = recordSudokuWin(state, {
      difficulty: 'sedang',
      durationSeconds: 260,
      mistakes: 1,
      hintsUsed: 0,
    });
    state = medWin.nextState;
    expect(medWin.newlyUnlockedDifficulty).toBe('sulit');
    expect(getUnlockedDifficulties(state.stats)).toEqual(['mudah', 'sedang', 'sulit']);

    // Win Sulit -> unlocks Ahli
    const hardWin = recordSudokuWin(state, {
      difficulty: 'sulit',
      durationSeconds: 320,
      mistakes: 1,
      hintsUsed: 1,
    });
    state = hardWin.nextState;
    expect(hardWin.newlyUnlockedDifficulty).toBe('ahli');

    // Win Ahli -> unlocks Master
    const expertWin = recordSudokuWin(state, {
      difficulty: 'ahli',
      durationSeconds: 400,
      mistakes: 1,
      hintsUsed: 1,
    });
    state = expertWin.nextState;
    expect(expertWin.newlyUnlockedDifficulty).toBe('master');
    expect(getUnlockedDifficulties(state.stats)).toEqual([
      'mudah',
      'sedang',
      'sulit',
      'ahli',
      'master',
    ]);
  });
});

describe('Achievement & Skin Reward System', () => {
  it('tracks progress and unlocks Neon Cyber after 10 Sedang wins and Quantum Holo after 10 Master wins', () => {
    let state = createInitialPlayerProgress();
    const mediumAch = ACHIEVEMENTS.find((a) => a.id === 'medium-master-10')!;

    for (let i = 1; i <= 9; i++) {
      state = recordSudokuWin(state, {
        difficulty: 'sedang',
        durationSeconds: 300,
        mistakes: 1,
        hintsUsed: 1,
      }).nextState;
      expect(mediumAch.evaluate(state.stats)).toEqual({
        current: i,
        target: 10,
        unlocked: false,
      });
      expect(state.unlockedSkins).not.toContain('cyber-neon');
    }

    const tenthWin = recordSudokuWin(state, {
      difficulty: 'sedang',
      durationSeconds: 200,
      mistakes: 0,
      hintsUsed: 0,
    });
    state = tenthWin.nextState;

    expect(state.unlockedAchievements).toContain('medium-master-10');
    expect(state.unlockedAchievements).toContain('speed-runner');
    expect(state.unlockedSkins).toContain('cyber-neon');
    expect(state.unlockedSkins).toContain('sunset-vapor');

    // Flawless on Sulit unlocks Royal Gilded
    const flawlessHard = recordSudokuWin(state, {
      difficulty: 'sulit',
      durationSeconds: 350,
      mistakes: 0,
      hintsUsed: 1,
    });
    state = flawlessHard.nextState;
    expect(state.unlockedSkins).toContain('royal-gilded');

    // Master x10 unlocks Nebula Cosmos & Quantum Holo
    for (let i = 1; i <= 10; i++) {
      state = recordSudokuWin(state, {
        difficulty: 'master',
        durationSeconds: 500,
        mistakes: 1,
        hintsUsed: 0,
      }).nextState;
    }
    expect(state.unlockedSkins).toContain('nebula-cosmos');
    expect(state.unlockedSkins).toContain('quantum-holo');
    expect(state.unlockedSkins).toContain('obsidian-ember');
  });
});

describe('Minesweeper Cyber Engine & Progression', () => {
  it('guarantees a safe first click zone and unlocks difficulties & skins sequentially', () => {
    const empty = createEmptyMinesweeperBoard(9, 9);
    const board = placeMinesSafely(empty, 10, 4, 4);

    // Safe cell and its 8 neighbors must not contain mines
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        expect(board[4 + dr][4 + dc].isMine).toBe(false);
      }
    }

    const firstReveal = revealMinesweeperCell(board, 4, 4);
    expect(firstReveal.hitMine).toBe(false);
    expect(firstReveal.nextBoard[4][4].isRevealed).toBe(true);

    let state = createInitialPlayerProgress();
    expect(isMinesweeperUnlocked('pemula', state.stats)).toBe(true);
    expect(isMinesweeperUnlocked('operasional', state.stats)).toBe(false);

    // Win Pemula 1x -> unlocks Operasional
    const win1 = recordMinesweeperWin(state, { difficulty: 'pemula', durationSeconds: 45 });
    state = win1.nextState;
    expect(win1.newlyUnlockedDifficulty).toBe('operasional');
    expect(isMinesweeperUnlocked('operasional', state.stats)).toBe(true);

    // Win Operasional 1x -> unlocks Elit
    const win2 = recordMinesweeperWin(state, { difficulty: 'operasional', durationSeconds: 90 });
    state = win2.nextState;
    expect(win2.newlyUnlockedDifficulty).toBe('elit');

    // Win Elit 1x (3rd total win) -> unlocks matrix-circuit & plasma-core skins
    const win3 = recordMinesweeperWin(state, { difficulty: 'elit', durationSeconds: 140 });
    state = win3.nextState;
    expect(state.unlockedSkins).toContain('matrix-circuit');
    expect(state.unlockedSkins).toContain('plasma-core');
  });
});

describe('Nonogram Pixel Engine & Achievements', () => {
  it('computes clues accurately, detects solved grids, and unlocks Retro Arcade skin after 5 puzzles', () => {
    expect(computeLineClue([false, true, true, false, true])).toEqual([2, 1]);
    expect(computeLineClue([false, false, false])).toEqual([0]);

    const firstPuzzle = NONOGRAM_PUZZLES[0];
    const { rowClues, colClues } = computeNonogramClues(firstPuzzle.solution);
    const solvedGrid = firstPuzzle.solution.map((row) =>
      row.map((cell) => (cell ? 1 : 2) as 0 | 1 | 2)
    );
    expect(isNonogramSolved(solvedGrid, rowClues, colClues)).toBe(true);

    let state = createInitialPlayerProgress();
    for (let i = 0; i < 5; i++) {
      const p = NONOGRAM_PUZZLES[i];
      state = recordNonogramWin(state, { puzzleId: p.id, tier: p.tier }).nextState;
    }
    expect(state.unlockedAchievements).toContain('nonogram-5-puzzles');
    expect(state.unlockedSkins).toContain('retro-pixel');
  });
});

describe('TypeBlaster Progression & Game-Specific Skins', () => {
  it('unlocks two ultimate tiers at combo milestones and synchronizes all targets for the second tier', () => {
    expect(getUltimateLevelForCombo(ULTIMATE_LEVEL_ONE_COMBO - 1)).toBe(0);
    expect(getUltimateLevelForCombo(ULTIMATE_LEVEL_ONE_COMBO)).toBe(1);
    expect(getUltimateLevelForCombo(ULTIMATE_LEVEL_TWO_COMBO)).toBe(2);
    expect(ULTIMATE_SLOW_DURATION_MS).toBe(5000);
    expect(ULTIMATE_SLOW_MULTIPLIER).toBe(0.2);

    const enemies: TypingEnemy[] = [
      { id: 1, word: 'planet', typedIndex: 2, x: 100, y: 80, vx: 0, speed: 50, shipClass: 'scout', hitFlash: 0 },
      { id: 2, word: 'orbit', typedIndex: 0, x: 120, y: 120, vx: 0, speed: 50, shipClass: 'scout', hitFlash: 0 },
    ];
    const target = synchronizeUltimateTarget(enemies, 1);

    expect(target?.word).toBe('planet');
    expect(enemies.map(({ word, typedIndex }) => [word, typedIndex])).toEqual([
      ['planet', 2],
      ['planet', 2],
    ]);
    enemies[0].typedIndex = 3;
    advanceUltimateWordProgress(enemies, 1, 3);
    expect(enemies.map((enemy) => enemy.typedIndex)).toEqual([3, 3]);
  });

  it('keeps Pilot wave counts and word lengths while spacing and slowing waves 5–7', () => {
    const expectedEnemies = [15, 17, 19];
    const expectedIntervals = [1900, 2150, 2400];

    for (let wave = 5; wave <= 7; wave++) {
      const plan = getWavePlan('pilot', wave);
      expect(plan.totalEnemies).toBe(expectedEnemies[wave - 5]);
      expect(plan.spawnIntervalMs).toBe(expectedIntervals[wave - 5]);

      const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
      const enemy = createEnemyForWave(wave, wave, 'pilot', 'id', 760, []);
      random.mockRestore();
      expect(enemy.word.length).toBeGreaterThan(6);
      expect(enemy.speed).toBeLessThan(60);
    }
  });

  it('counts WPM time only while words are available to type', () => {
    const activeTime = addTypingActiveTime(1200, 500, true);
    expect(activeTime).toBe(1700);
    expect(addTypingActiveTime(activeTime, 5000, false)).toBe(activeTime);
  });

  it('pauses between waves and slows a word after typing begins', () => {
    const enemy: TypingEnemy = {
      id: 1,
      word: 'pilot',
      typedIndex: 0,
      x: 100,
      y: 20,
      vx: 0,
      speed: 50,
      shipClass: 'scout',
      hitFlash: 0,
    };

    expect(TYPING_WAVE_BREAK_MS).toBeGreaterThanOrEqual(4000);
    expect(TYPING_WAVE_BREAK_MS).toBeLessThanOrEqual(6000);
    expect(getEnemyFallSpeed(enemy)).toBe(50);
    expect(getEnemyFallSpeed({ ...enemy, typedIndex: 1 })).toBeLessThan(20);
    expect(getEnemyFallSpeed(enemy, true)).toBe(10);
  });

  it('keeps every achievement reward in the same game as its achievement', () => {
    for (const achievement of ACHIEVEMENTS) {
      expect(getSkinById(achievement.skinRewardId).gameId).toBe(achievement.gameId);
    }
  });

  it('migrates a legacy equipped Sudoku skin without applying it to other games', () => {
    const savedProgress = {
      stats: createInitialStats(),
      hintTokens: 4,
      unlockedAchievements: [],
      unlockedSkins: ['minimal-studio', 'classic-ivory'],
      equippedSkinId: 'classic-ivory',
    };
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify(savedProgress),
    });

    try {
      const state = loadPlayerProgress();
      expect(state.hintTokens).toBe(4);
      expect(state.equippedSkinByGame.sudoku).toBe('classic-ivory');
      expect(state.equippedSkinByGame.minesweeper).toBe('mine-radar');
      expect(state.equippedSkinByGame.nonogram).toBe('nono-studio');
      expect(state.equippedSkinByGame['typing-shooter']).toBe('type-interceptor');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('tracks typing runs and unlocks only TypeBlaster rewards at their milestones', () => {
    let state = createInitialPlayerProgress();
    expect(state.equippedSkinByGame['typing-shooter']).toBe('type-interceptor');
    expect(state.equippedSkinByGame.sudoku).toBe('minimal-studio');

    const loss = recordTypingRun(state, {
      difficulty: 'kadet',
      won: false,
      score: 120,
      wpm: 24,
      wordsDestroyed: 4,
    });
    state = loss.nextState;
    expect(state.stats.totalGamesPlayed).toBe(1);
    expect(state.stats.totalWins).toBe(0);
    expect(state.stats.typingWinsByDifficulty.kadet).toBe(0);
    expect(state.unlockedSkins).not.toContain('type-emerald-wing');

    const kadetWin = recordTypingRun(state, {
      difficulty: 'kadet',
      won: true,
      score: 420,
      wpm: 36,
      wordsDestroyed: 12,
    });
    state = kadetWin.nextState;
    expect(kadetWin.newlyUnlockedDifficulty).toBe('pilot');
    expect(state.unlockedSkins).toContain('type-emerald-wing');
    expect(state.unlockedSkins).not.toContain('type-solar-phoenix');

    const pilotWin = recordTypingRun(state, {
      difficulty: 'pilot',
      won: true,
      score: 900,
      wpm: 48,
      wordsDestroyed: 20,
    });
    state = pilotWin.nextState;
    expect(pilotWin.newlyUnlockedDifficulty).toBe('ace');
    expect(state.unlockedSkins).toContain('type-solar-phoenix');

    state = recordTypingRun(state, {
      difficulty: 'ace',
      won: true,
      score: 1800,
      wpm: 56,
      wordsDestroyed: 32,
    }).nextState;
    expect(state.unlockedSkins).toContain('type-void-phantom');
    expect(state.equippedSkinByGame.sudoku).toBe('minimal-studio');
  });
});
