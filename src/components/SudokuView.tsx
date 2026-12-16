import {
  CheckCircle2,
  Clock,
  Eraser,
  Heart,
  Lightbulb,
  Lock,
  Palette,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  cloneGrid,
  createEmptyNotes,
  DIFFICULTY_CONFIG,
  generateSudokuPuzzle,
  getCompletedUnitsForCell,
  getDigitCounts,
  isBoardSolved,
  isDifficultyUnlocked,
} from '../games/sudoku/engine';
import {
  clearActiveSudokuGame,
  loadActiveSudokuGame,
  saveActiveSudokuGame,
} from '../systems/progressStorage';
import type { WinOutcome } from '../systems/progressStorage';
import { getSkinById, RARITY_META } from '../systems/skins';
import { playGameSound } from '../systems/soundEffects';
import type {
  PlayerProgressState,
  SudokuDifficulty,
  SudokuSavedGame,
} from '../types/gameStation';
import { DIFFICULTY_ORDER } from '../types/gameStation';
import { SkinEffectCanvas } from './SkinEffectCanvas';
import { SkinAudioTrack } from './SkinAudioTrack';

interface SudokuViewProps {
  progress: PlayerProgressState;
  onGameWon: (result: {
    difficulty: SudokuDifficulty;
    durationSeconds: number;
    mistakes: number;
    hintsUsed: number;
  }) => WinOutcome;
  onGameLost: () => void;
  onSpendHintToken: () => boolean;
  onEquipSkin: (skinId: string) => void;
  onOpenSkins: () => void;
}

interface HistorySnapshot {
  board: number[][];
  notes: number[][][];
}

function cloneNotes(notes: number[][][]): number[][][] {
  return notes.map((row) => row.map((cell) => [...cell]));
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function createFreshGame(difficulty: SudokuDifficulty): SudokuSavedGame {
  const { puzzle, solution } = generateSudokuPuzzle(difficulty);
  return {
    difficulty,
    board: cloneGrid(puzzle),
    puzzle,
    solution,
    notes: createEmptyNotes(),
    mistakes: 0,
    maxMistakes: 3,
    hintsUsed: 0,
    elapsedSeconds: 0,
    status: 'playing',
  };
}

export function SudokuView({
  progress,
  onGameWon,
  onGameLost,
  onSpendHintToken,
  onEquipSkin,
  onOpenSkins,
}: SudokuViewProps) {
  const [game, setGame] = useState<SudokuSavedGame>(() => {
    const saved = loadActiveSudokuGame();
    if (saved && saved.status === 'playing') {
      return saved;
    }
    return createFreshGame('mudah');
  });

  const [selected, setSelected] = useState<{ row: number; col: number } | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [wrongCell, setWrongCell] = useState<string | null>(null);
  const [justPlacedKey, setJustPlacedKey] = useState<string | null>(null);
  const [flashCells, setFlashCells] = useState<Set<string>>(new Set());
  const [burstTick, setBurstTick] = useState(0);
  const [winOutcome, setWinOutcome] = useState<WinOutcome | null>(null);

  const wrongTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  const activeSkin = getSkinById(progress.equippedSkinByGame.sudoku);
  const activeRarity = RARITY_META[activeSkin.rarity];

  // Persist active game whenever state changes
  useEffect(() => {
    if (game.status === 'playing') {
      saveActiveSudokuGame(game);
    } else {
      clearActiveSudokuGame();
    }
  }, [game]);

  // Game timer
  useEffect(() => {
    if (game.status !== 'playing' || paused) return;
    const interval = window.setInterval(() => {
      setGame((prev) => {
        if (prev.status !== 'playing') return prev;
        return { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [game.status, paused]);

  const startNewGame = useCallback((difficulty: SudokuDifficulty) => {
    setWinOutcome(null);
    setPaused(false);
    setHistory([]);
    setSelected(null);
    setWrongCell(null);
    setJustPlacedKey(null);
    setFlashCells(new Set());
    setGame(createFreshGame(difficulty));
  }, []);

  const triggerUnitFlash = useCallback((row: number, col: number, board: number[][], solution: number[][]) => {
    const { rowDone, colDone, boxDone } = getCompletedUnitsForCell(board, solution, row, col);
    if (!rowDone && !colDone && !boxDone) return;

    const cells = new Set<string>();
    if (rowDone) {
      for (let c = 0; c < 9; c++) cells.add(`${row}-${c}`);
    }
    if (colDone) {
      for (let r = 0; r < 9; r++) cells.add(`${r}-${col}`);
    }
    if (boxDone) {
      const br = Math.floor(row / 3) * 3;
      const bc = Math.floor(col / 3) * 3;
      for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) cells.add(`${r}-${c}`);
      }
    }

    setFlashCells(cells);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashCells(new Set()), 650);
  }, []);

  const handleEnterDigit = useCallback(
    (num: number) => {
      if (!selected || game.status !== 'playing' || paused) return;
      const { row, col } = selected;
      if (game.puzzle[row][col] !== 0) return;
      if (game.board[row][col] === game.solution[row][col]) return;

      if (notesMode) {
        playGameSound('select', activeSkin.id);
        setHistory((prev) => [
          ...prev,
          { board: cloneGrid(game.board), notes: cloneNotes(game.notes) },
        ]);
        setGame((prev) => {
          const nextNotes = cloneNotes(prev.notes);
          const current = nextNotes[row][col];
          nextNotes[row][col] = current.includes(num)
            ? current.filter((n) => n !== num)
            : [...current, num].sort((a, b) => a - b);
          const nextBoard = cloneGrid(prev.board);
          nextBoard[row][col] = 0;
          return { ...prev, board: nextBoard, notes: nextNotes };
        });
        return;
      }

      const isCorrect = game.solution[row][col] === num;

      if (!isCorrect) {
        playGameSound('error', activeSkin.id);
        const key = `${row}-${col}`;
        setWrongCell(key);
        if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = window.setTimeout(() => setWrongCell(null), 500);

        const nextMistakes = game.mistakes + 1;
        const lost = nextMistakes >= game.maxMistakes;
        setGame((prev) => ({
          ...prev,
          mistakes: nextMistakes,
          status: lost ? 'lost' : 'playing',
        }));
        if (lost) {
          playGameSound('lose', activeSkin.id);
          onGameLost();
        }
        return;
      }

      // Correct placement
      setHistory((prev) => [
        ...prev,
        { board: cloneGrid(game.board), notes: cloneNotes(game.notes) },
      ]);

      const nextBoard = cloneGrid(game.board);
      nextBoard[row][col] = num;

      const nextNotes = cloneNotes(game.notes);
      nextNotes[row][col] = [];
      // Clear matching candidate notes in peer row, col, and 3x3 box
      const boxR = Math.floor(row / 3) * 3;
      const boxC = Math.floor(col / 3) * 3;
      for (let i = 0; i < 9; i++) {
        nextNotes[row][i] = nextNotes[row][i].filter((n) => n !== num);
        nextNotes[i][col] = nextNotes[i][col].filter((n) => n !== num);
      }
      for (let r = boxR; r < boxR + 3; r++) {
        for (let c = boxC; c < boxC + 3; c++) {
          nextNotes[r][c] = nextNotes[r][c].filter((n) => n !== num);
        }
      }

      const cellKey = `${row}-${col}`;
      setJustPlacedKey(cellKey);
      setBurstTick((tick) => tick + 1);
      triggerUnitFlash(row, col, nextBoard, game.solution);

      const solved = isBoardSolved(nextBoard, game.solution);
      const completedUnit = getCompletedUnitsForCell(nextBoard, game.solution, row, col);
      playGameSound(
        solved
          ? 'win'
          : completedUnit.rowDone || completedUnit.colDone || completedUnit.boxDone
            ? 'unit'
            : 'success',
        activeSkin.id
      );
      setGame((prev) => ({
        ...prev,
        board: nextBoard,
        notes: nextNotes,
        status: solved ? 'won' : 'playing',
      }));

      if (solved) {
        const outcome = onGameWon({
          difficulty: game.difficulty,
          durationSeconds: game.elapsedSeconds,
          mistakes: game.mistakes,
          hintsUsed: game.hintsUsed,
        });
        setWinOutcome(outcome);
      }
    },
    [selected, game, paused, notesMode, onGameLost, onGameWon, triggerUnitFlash, activeSkin.id]
  );

  const handleErase = useCallback(() => {
    if (!selected || game.status !== 'playing' || paused) return;
    const { row, col } = selected;
    if (game.puzzle[row][col] !== 0) return;
    if (game.board[row][col] === 0 && game.notes[row][col].length === 0) return;

    setHistory((prev) => [
      ...prev,
      { board: cloneGrid(game.board), notes: cloneNotes(game.notes) },
    ]);
    setGame((prev) => {
      const nextBoard = cloneGrid(prev.board);
      const nextNotes = cloneNotes(prev.notes);
      nextBoard[row][col] = 0;
      nextNotes[row][col] = [];
      return { ...prev, board: nextBoard, notes: nextNotes };
    });
  }, [selected, game, paused]);

  const handleUndo = useCallback(() => {
    if (history.length === 0 || game.status !== 'playing' || paused) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setGame((prev) => ({
      ...prev,
      board: last.board,
      notes: last.notes,
    }));
  }, [history, game.status, paused]);

  const handleHint = useCallback(() => {
    if (game.status !== 'playing' || paused || progress.hintTokens <= 0) return;
    let target = selected;
    if (!target || game.board[target.row][target.col] !== 0) {
      const empties: { row: number; col: number }[] = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (game.board[r][c] === 0) empties.push({ row: r, col: c });
        }
      }
      if (empties.length === 0) return;
      target = empties[Math.floor(Math.random() * empties.length)];
      setSelected(target);
    }
    if (!onSpendHintToken()) return;
    playGameSound('hint', activeSkin.id);

    const { row, col } = target;
    const correctNum = game.solution[row][col];

    setHistory((prev) => [
      ...prev,
      { board: cloneGrid(game.board), notes: cloneNotes(game.notes) },
    ]);

    const nextBoard = cloneGrid(game.board);
    nextBoard[row][col] = correctNum;
    const nextNotes = cloneNotes(game.notes);
    nextNotes[row][col] = [];

    const nextHints = game.hintsUsed + 1;
    const solved = isBoardSolved(nextBoard, game.solution);

    setJustPlacedKey(`${row}-${col}`);
    setBurstTick((tick) => tick + 1);
    triggerUnitFlash(row, col, nextBoard, game.solution);

    setGame((prev) => ({
      ...prev,
      board: nextBoard,
      notes: nextNotes,
      hintsUsed: nextHints,
      status: solved ? 'won' : 'playing',
    }));

    if (solved) {
      playGameSound('win', activeSkin.id);
      const outcome = onGameWon({
        difficulty: game.difficulty,
        durationSeconds: game.elapsedSeconds,
        mistakes: game.mistakes,
        hintsUsed: nextHints,
      });
      setWinOutcome(outcome);
    }
  }, [
    activeSkin.id,
    game,
    paused,
    selected,
    onGameWon,
    onSpendHintToken,
    progress.hintTokens,
    triggerUnitFlash,
  ]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (game.status !== 'playing' || paused) return;
      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        handleEnterDigit(Number(e.key));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesMode((v) => !v);
        return;
      }
      if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || !e.metaKey)) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (!selected) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected({ row: (selected.row + 8) % 9, col: selected.col });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected({ row: (selected.row + 1) % 9, col: selected.col });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelected({ row: selected.row, col: (selected.col + 8) % 9 });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected({ row: selected.row, col: (selected.col + 1) % 9 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.status, paused, selected, handleEnterDigit, handleErase, handleUndo]);

  const digitCounts = useMemo(() => getDigitCounts(game.board), [game.board]);
  const selectedValue = selected ? game.board[selected.row][selected.col] : 0;

  return (
    <div>
      <SkinAudioTrack skinId={activeSkin.id} active={game.status === 'playing' && !paused} />
      {/* 5-Tier Sequential Difficulty Selector */}
      <div className="difficulty-bar" role="group" aria-label="Pilih Tingkat Kesulitan">
        {DIFFICULTY_ORDER.map((diff) => {
          const meta = DIFFICULTY_CONFIG[diff];
          const unlocked = isDifficultyUnlocked(diff, progress.stats);
          const isActive = game.difficulty === diff;
          const wins = progress.stats.winsByDifficulty[diff];
          const fastest = progress.stats.fastestWinByDifficulty[diff];

          return (
            <button
              key={diff}
              className={`diff-pill ${isActive ? 'active' : ''} ${!unlocked ? 'locked' : ''}`}
              style={{ '--diff-accent': meta.accentColor } as React.CSSProperties}
              disabled={!unlocked}
              onClick={() => startNewGame(diff)}
              title={
                unlocked
                  ? meta.subtitle
                  : `Selesaikan tingkat ${DIFFICULTY_CONFIG[meta.requiredPrevious!].label} minimal 1× untuk membuka`
              }
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{ fontWeight: 800, fontSize: '0.95rem', color: unlocked ? '#f8fafc' : '#94a3b8' }}>
                  {meta.label}
                </span>
                {unlocked ? (
                  wins > 0 ? (
                    <CheckCircle2 size={15} color="#4ade80" />
                  ) : (
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: meta.accentColor,
                      }}
                    />
                  )
                ) : (
                  <Lock size={14} color="#64748b" />
                )}
              </div>

              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                {unlocked ? (
                  fastest !== null ? (
                    <span>
                      Menang: {wins}× • Terbaik {formatDuration(fastest)}
                    </span>
                  ) : (
                    <span>Siap dimainkan • {wins}× menang</span>
                  )
                ) : (
                  <span>
                    Butuh 1× {DIFFICULTY_CONFIG[meta.requiredPrevious!].label}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="sudoku-layout">
        {/* Left: Board & HUD */}
        <div>
          <div className="hud-row">
            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
              <div className="hud-stat">
                <Clock size={15} color="#38bdf8" />
                <span className="mono">{formatDuration(game.elapsedSeconds)}</span>
              </div>
              <div className="hud-stat">
                <Heart
                  size={15}
                  color={game.mistakes >= 2 ? '#fb7185' : '#f43f5e'}
                  fill={game.mistakes < 3 ? '#f43f5e' : 'none'}
                />
                <span>
                  Kesalahan: <strong className="mono">{game.mistakes}/{game.maxMistakes}</strong>
                </span>
              </div>
              <div className="hud-stat" title="Petunjuk terpakai">
                <Lightbulb size={15} color="#fbbf24" />
                <span className="mono">{game.hintsUsed}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                className="btn-secondary"
                style={{ padding: '0.42rem 0.72rem', fontSize: '0.8rem' }}
                onClick={() => setPaused((p) => !p)}
                disabled={game.status !== 'playing'}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? 'Lanjut' : 'Jeda'}
              </button>
              <button
                className="btn-secondary"
                style={{ padding: '0.42rem 0.72rem', fontSize: '0.8rem' }}
                onClick={() => startNewGame(game.difficulty)}
                title="Acak papan baru"
              >
                <RotateCcw size={14} />
                Baru
              </button>
            </div>
          </div>

          {/* Board Shell with Equipped Visual Skin */}
          <div className={`sudoku-board-shell skin-${activeSkin.effectType}`}>
            <SkinEffectCanvas
              effectType={activeSkin.effectType}
              burstTick={burstTick}
              layer={3}
              opacity={0.68}
            />

            {paused ? (
              <div
                style={{
                  position: 'relative',
                  zIndex: 5,
                  aspectRatio: '1 / 1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem',
                  background: 'rgba(7, 11, 20, 0.85)',
                  borderRadius: 12,
                }}
              >
                <Pause size={42} color="#38bdf8" />
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>Permainan Dijeda</div>
                <button className="btn-primary" onClick={() => setPaused(false)}>
                  <Play size={16} />
                  Lanjutkan Permainan
                </button>
              </div>
            ) : (
              <div className="sudoku-grid" role="grid" aria-label="Papan Sudoku 9 kali 9">
                {game.board.map((rowArr, r) =>
                  rowArr.map((val, c) => {
                    const key = `${r}-${c}`;
                    const isFixed = game.puzzle[r][c] !== 0;
                    const isSelected = selected?.row === r && selected?.col === c;
                    const isPeer =
                      selected !== null &&
                      !isSelected &&
                      (selected.row === r ||
                        selected.col === c ||
                        (Math.floor(selected.row / 3) === Math.floor(r / 3) &&
                          Math.floor(selected.col / 3) === Math.floor(c / 3)));
                    const isSameDigit =
                      selectedValue !== 0 && val === selectedValue && !isSelected;
                    const isWrong = wrongCell === key;
                    const isJustPlaced = justPlacedKey === key;
                    const isFlashing = flashCells.has(key);
                    const cellNotes = game.notes[r][c];

                    const classes = [
                      'sudoku-cell',
                      isFixed ? 'fixed' : '',
                      c === 2 || c === 5 ? 'box-right' : '',
                      r === 2 || r === 5 ? 'box-bottom' : '',
                      r === 8 ? 'row-last' : '',
                      isSelected ? 'selected' : isSameDigit ? 'same-digit' : isPeer ? 'peer' : '',
                      isWrong ? 'invalid' : '',
                      isJustPlaced ? 'just-placed' : '',
                      isFlashing ? 'unit-flash' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={key}
                        type="button"
                        className={classes}
                        onClick={() => {
                          setSelected({ row: r, col: c });
                          playGameSound('select', activeSkin.id);
                        }}
                        aria-label={`Baris ${r + 1} Kolom ${c + 1}${val ? `, angka ${val}` : ', kosong'}`}
                      >
                        {val !== 0 ? (
                          val
                        ) : cellNotes.length > 0 ? (
                          <div className="notes-grid">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                              <span key={n}>{cellNotes.includes(n) ? n : ''}</span>
                            ))}
                          </div>
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Controls, Numpad & Active Skin Card */}
        <aside className="glass-card sudoku-controls-panel">
          <div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>
              Tingkat Kesulitan Aktif
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: DIFFICULTY_CONFIG[game.difficulty].accentColor,
                }}
              >
                {DIFFICULTY_CONFIG[game.difficulty].label}
              </span>
              <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                {DIFFICULTY_CONFIG[game.difficulty].subtitle.split(' ')[0]} Mode
              </span>
            </div>
          </div>

          <div className="action-grid">
            <button
              className="action-btn"
              onClick={handleUndo}
              disabled={history.length === 0 || game.status !== 'playing' || paused}
            >
              <Undo2 size={18} />
              <span>Undo</span>
            </button>
            <button
              className="action-btn"
              onClick={handleErase}
              disabled={!selected || game.status !== 'playing' || paused}
            >
              <Eraser size={18} />
              <span>Hapus</span>
            </button>
            <button
              className={`action-btn ${notesMode ? 'active' : ''}`}
              onClick={() => setNotesMode((v) => !v)}
              disabled={game.status !== 'playing' || paused}
            >
              <Pencil size={18} />
              <span>Catatan {notesMode ? 'ON' : 'OFF'}</span>
            </button>
            <button
              className="action-btn"
              onClick={handleHint}
              disabled={game.status !== 'playing' || paused || progress.hintTokens <= 0}
              title={progress.hintTokens > 0 ? 'Gunakan 1 token petunjuk' : 'Selesaikan level Sudoku untuk mendapatkan token'}
            >
              <Lightbulb size={18} color="#fbbf24" />
              <span>Petunjuk · {progress.hintTokens}</span>
            </button>
          </div>

          <div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
              Masukkan Angka (atau tekan keyboard 1–9)
            </div>
            <div className="numpad-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                const remaining = 9 - digitCounts[num];
                const isDone = remaining <= 0;
                return (
                  <button
                    key={num}
                    className={`numpad-btn ${isDone ? 'completed' : ''}`}
                    disabled={game.status !== 'playing' || paused || isDone}
                    onClick={() => handleEnterDigit(num)}
                  >
                    <span className="mono">{num}</span>
                    <span className="numpad-remaining">{isDone ? '✓' : remaining}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Skin Box */}
          <div
            style={{
              padding: '0.85rem',
              borderRadius: 14,
              background: 'rgba(7, 11, 20, 0.72)',
              border: `1px solid ${activeRarity.borderGlow}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Palette size={13} color={activeRarity.color} />
                Skin Papan Terpasang
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: activeRarity.color }}>
                {activeRarity.label}
              </span>
            </div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', marginBottom: 2 }}>{activeSkin.name}</div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.65rem' }}>
              {activeSkin.effectLabel}
            </div>
            <button
              className="btn-secondary"
              style={{ width: '100%', padding: '0.48rem 0.75rem', fontSize: '0.8rem' }}
              onClick={onOpenSkins}
            >
              <Sparkles size={14} />
              Ganti / Lihat Koleksi Skin ({progress.unlockedSkins.length})
            </button>
          </div>
        </aside>
      </div>

      {/* Victory Modal */}
      {game.status === 'won' && winOutcome && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ textAlign: 'center', marginBottom: '1.15rem' }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  margin: '0 auto 0.75rem',
                  borderRadius: '50%',
                  background: 'rgba(34, 197, 94, 0.16)',
                  border: '1px solid rgba(74, 222, 128, 0.45)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Trophy size={28} color="#4ade80" />
              </div>
              <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.45rem', fontWeight: 800 }}>
                Sudoku {DIFFICULTY_CONFIG[game.difficulty].label} Selesai!
              </h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
                Kerja bagus! Statistik dan progres achievement-mu telah diperbarui.
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.6rem',
                marginBottom: '1rem',
              }}
            >
              <div style={{ padding: '0.7rem', borderRadius: 12, background: 'rgba(30, 41, 59, 0.65)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Waktu</div>
                <div className="mono" style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {formatDuration(game.elapsedSeconds)}
                </div>
              </div>
              <div style={{ padding: '0.7rem', borderRadius: 12, background: 'rgba(30, 41, 59, 0.65)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Kesalahan</div>
                <div className="mono" style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {game.mistakes}
                </div>
              </div>
              <div style={{ padding: '0.7rem', borderRadius: 12, background: 'rgba(30, 41, 59, 0.65)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Petunjuk</div>
                <div className="mono" style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {game.hintsUsed}
                </div>
              </div>
            </div>

            {winOutcome.newlyUnlockedDifficulty && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: 14,
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  marginBottom: '0.9rem',
                }}
              >
                <div style={{ fontWeight: 800, color: '#38bdf8', fontSize: '0.92rem' }}>
                  🔓 Tingkat Kesulitan Baru Terbuka: {DIFFICULTY_CONFIG[winOutcome.newlyUnlockedDifficulty].label}!
                </div>
                <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: 2 }}>
                  Kamu sekarang siap menantang level {DIFFICULTY_CONFIG[winOutcome.newlyUnlockedDifficulty].label}.
                </div>
              </div>
            )}

            <div
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 12,
                background: 'rgba(251, 191, 36, 0.12)',
                border: '1px solid rgba(251, 191, 36, 0.35)',
                marginBottom: '0.9rem',
                color: '#fde68a',
                fontSize: '0.86rem',
                fontWeight: 700,
              }}
            >
              💡 +{winOutcome.hintTokensEarned} token petunjuk dari level {DIFFICULTY_CONFIG[game.difficulty].label}
            </div>

            {winOutcome.newlyUnlockedAchievements.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.45rem' }}>
                  ✨ Achievement & Skin Baru Terbuka!
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {winOutcome.newlyUnlockedAchievements.map((ach) => {
                    const skin = getSkinById(ach.skinRewardId);
                    const rarity = RARITY_META[skin.rarity];
                    const equipped = progress.equippedSkinByGame[skin.gameId] === skin.id;
                    return (
                      <div
                        key={ach.id}
                        style={{
                          padding: '0.7rem 0.85rem',
                          borderRadius: 12,
                          background: 'rgba(7, 11, 20, 0.8)',
                          border: `1px solid ${rarity.borderGlow}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{ach.title}</div>
                          <div style={{ fontSize: '0.76rem', color: rarity.color }}>
                            Hadiah: {skin.name} ({rarity.label})
                          </div>
                        </div>
                        <button
                          className={equipped ? 'btn-secondary' : 'btn-primary'}
                          style={{ padding: '0.4rem 0.72rem', fontSize: '0.76rem' }}
                          disabled={equipped}
                          onClick={() => onEquipSkin(skin.id)}
                        >
                          {equipped ? 'Terpasang' : 'Pasang Skin'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              {winOutcome.newlyUnlockedDifficulty && (
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => startNewGame(winOutcome.newlyUnlockedDifficulty!)}
                >
                  Mainkan {DIFFICULTY_CONFIG[winOutcome.newlyUnlockedDifficulty].label}
                </button>
              )}
              <button
                className={winOutcome.newlyUnlockedDifficulty ? 'btn-secondary' : 'btn-primary'}
                style={{ flex: 1 }}
                onClick={() => startNewGame(game.difficulty)}
              >
                Main Lagi ({DIFFICULTY_CONFIG[game.difficulty].label})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {game.status === 'lost' && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 56,
                height: 56,
                margin: '0 auto 0.75rem',
                borderRadius: '50%',
                background: 'rgba(244, 63, 94, 0.16)',
                border: '1px solid rgba(251, 113, 133, 0.45)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Heart size={26} color="#fb7185" />
            </div>
            <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.4rem', fontWeight: 800 }}>
              Kesalahan Maksimal Tercapai
            </h2>
            <p style={{ margin: '0 0 1.25rem', color: '#94a3b8', fontSize: '0.9rem' }}>
              Kamu membuat 3 kesalahan pada level {DIFFICULTY_CONFIG[game.difficulty].label}. Coba lagi dengan papan baru atau gunakan Mode Catatan!
            </p>
            <button
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => startNewGame(game.difficulty)}
            >
              <RotateCcw size={16} />
              Coba Papan Baru ({DIFFICULTY_CONFIG[game.difficulty].label})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
