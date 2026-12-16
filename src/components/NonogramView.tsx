import {
  CheckCircle2,
  Clock,
  Eraser,
  Lightbulb,
  Paintbrush,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeNonogramClues,
  createEmptyNonogramGrid,
  generateRandomNonogramPuzzle,
  isClueSatisfied,
  isNonogramSolved,
  NONOGRAM_PUZZLES,
} from '../games/nonogram/engine';
import type { NonogramWinOutcome } from '../systems/progressStorage';
import { getSkinById, RARITY_META } from '../systems/skins';
import { playGameSound } from '../systems/soundEffects';
import type {
  NonogramCellMark,
  NonogramPuzzleDef,
  NonogramSizeTier,
  PlayerProgressState,
} from '../types/gameStation';
import { SkinEffectCanvas } from './SkinEffectCanvas';
import { SkinAudioTrack } from './SkinAudioTrack';

interface NonogramViewProps {
  progress: PlayerProgressState;
  onGameWon: (result: {
    puzzleId: string;
    tier: NonogramSizeTier;
    durationSeconds: number;
  }) => NonogramWinOutcome;
  onEquipSkin: (skinId: string) => void;
}

const TIERS: Array<{ id: NonogramSizeTier; label: string; desc: string }> = [
  { id: '5x5', label: '5×5 Pemula', desc: 'Cepat & Santai' },
  { id: '8x8', label: '8×8 Menengah', desc: 'Ikon Piksel Klasik' },
  { id: '10x10', label: '10×10 Ahli', desc: 'Ilustrasi Detail' },
];

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function NonogramView({ progress, onGameWon, onEquipSkin }: NonogramViewProps) {
  const [tier, setTier] = useState<NonogramSizeTier>('5x5');
  const [puzzle, setPuzzle] = useState<NonogramPuzzleDef>(() => NONOGRAM_PUZZLES[0]);
  const [grid, setGrid] = useState<NonogramCellMark[][]>(() =>
    createEmptyNonogramGrid(NONOGRAM_PUZZLES[0].size)
  );
  const [tool, setTool] = useState<'fill' | 'cross' | 'erase'>('fill');
  const [status, setStatus] = useState<'playing' | 'won'>('playing');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [winOutcome, setWinOutcome] = useState<NonogramWinOutcome | null>(null);
  const activeSkin = getSkinById(progress.equippedSkinByGame.nonogram);

  const draggingRef = useRef(false);
  const dragTargetMarkRef = useRef<NonogramCellMark>(1);

  const clues = useMemo(() => computeNonogramClues(puzzle.solution), [puzzle]);

  useEffect(() => {
    const stopDrag = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointerup', stopDrag);
    return () => window.removeEventListener('pointerup', stopDrag);
  }, []);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => setElapsedSeconds((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const loadPuzzle = useCallback((nextPuzzle: NonogramPuzzleDef) => {
    playGameSound('start', activeSkin.id);
    setTier(nextPuzzle.tier);
    setPuzzle(nextPuzzle);
    setGrid(createEmptyNonogramGrid(nextPuzzle.size));
    setStatus('playing');
    setElapsedSeconds(0);
    setWinOutcome(null);
  }, [activeSkin.id]);

  const handleSelectTier = useCallback(
    (nextTier: NonogramSizeTier) => {
      const first = NONOGRAM_PUZZLES.find((p) => p.tier === nextTier) ?? NONOGRAM_PUZZLES[0];
      loadPuzzle(first);
    },
    [loadPuzzle]
  );

  const applyMark = useCallback(
    (row: number, col: number, mark: NonogramCellMark) => {
      if (status !== 'playing') return;
      if (grid[row][col] === mark) return;
      const next = grid.map((line) => [...line]);
      next[row][col] = mark;
      setGrid(next);

      if (isNonogramSolved(next, clues.rowClues, clues.colClues)) {
        playGameSound('win', activeSkin.id);
        setStatus('won');
        const outcome = onGameWon({
          puzzleId: puzzle.id,
          tier: puzzle.tier,
          durationSeconds: elapsedSeconds,
        });
        setWinOutcome(outcome);
      }
    },
    [status, grid, clues, onGameWon, puzzle.id, puzzle.tier, elapsedSeconds, activeSkin.id]
  );

  const handleCellPointerDown = useCallback(
    (e: React.PointerEvent, row: number, col: number) => {
      if (status !== 'playing') return;
      if (e.button === 2) return; // handled by context menu

      const current = grid[row][col];
      let targetMark: NonogramCellMark = 0;

      if (tool === 'fill') {
        targetMark = current === 1 ? 0 : 1;
      } else if (tool === 'cross') {
        targetMark = current === 2 ? 0 : 2;
      } else {
        targetMark = 0;
      }

      draggingRef.current = true;
      dragTargetMarkRef.current = targetMark;
      if (current !== targetMark) {
        playGameSound(targetMark === 0 ? 'move' : 'success', activeSkin.id);
      }
      applyMark(row, col, targetMark);
    },
    [status, grid, tool, applyMark, activeSkin.id]
  );

  const handleCellPointerEnter = useCallback(
    (row: number, col: number) => {
      if (!draggingRef.current || status !== 'playing') return;
      if (grid[row][col] !== dragTargetMarkRef.current) {
        playGameSound(dragTargetMarkRef.current === 0 ? 'move' : 'success', activeSkin.id);
      }
      applyMark(row, col, dragTargetMarkRef.current);
    },
    [status, grid, applyMark, activeSkin.id]
  );

  const handleRightClick = useCallback(
    (e: React.MouseEvent, row: number, col: number) => {
      e.preventDefault();
      if (status !== 'playing') return;
      const current = grid[row][col];
      if (current !== 2) playGameSound('success', activeSkin.id);
      applyMark(row, col, current === 2 ? 0 : 2);
    },
    [status, grid, applyMark, activeSkin.id]
  );

  const handleHint = useCallback(() => {
    if (status !== 'playing') return;
    playGameSound('hint', activeSkin.id);
    const candidates: Array<{ r: number; c: number; mark: NonogramCellMark }> = [];
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        const shouldFill = puzzle.solution[r][c];
        if (shouldFill && grid[r][c] !== 1) {
          candidates.push({ r, c, mark: 1 });
        } else if (!shouldFill && grid[r][c] === 1) {
          candidates.push({ r, c, mark: 2 });
        }
      }
    }
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    applyMark(pick.r, pick.c, pick.mark);
  }, [status, puzzle, grid, applyMark, activeSkin.id]);

  const tierPuzzles = useMemo(
    () => NONOGRAM_PUZZLES.filter((p) => p.tier === tier),
    [tier]
  );

  const rowSatisfied = useMemo(
    () =>
      grid.map((row, r) =>
        isClueSatisfied(
          row.map((v) => v === 1),
          clues.rowClues[r]
        )
      ),
    [grid, clues.rowClues]
  );

  const colSatisfied = useMemo(
    () =>
      Array.from({ length: puzzle.size }, (_, c) =>
        isClueSatisfied(
          grid.map((row) => row[c] === 1),
          clues.colClues[c]
        )
      ),
    [grid, puzzle.size, clues.colClues]
  );

  const maxRowClueLen = Math.max(...clues.rowClues.map((c) => c.length));
  const maxColClueLen = Math.max(...clues.colClues.map((c) => c.length));
  const rowClueWidth = Math.max(44, maxRowClueLen * 15 + 14);
  const colClueHeight = Math.max(44, maxColClueLen * 15 + 12);

  return (
    <div>
      <SkinAudioTrack skinId={activeSkin.id} active={status === 'playing'} />
      {/* Size Tier Selector */}
      <div
        className="difficulty-bar"
        style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
        role="group"
        aria-label="Pilih Ukuran Nonogram"
      >
        {TIERS.map((t) => {
          const active = tier === t.id;
          const wins = progress.stats.nonogramWinsByTier[t.id] ?? 0;
          return (
            <button
              key={t.id}
              className={`diff-pill ${active ? 'active' : ''}`}
              style={{ '--diff-accent': '#ec4899' } as React.CSSProperties}
              onClick={() => handleSelectTier(t.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, fontSize: '0.94rem' }}>{t.label}</span>
                {wins > 0 && <CheckCircle2 size={15} color="#4ade80" />}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                {t.desc} • {wins}× selesai
              </div>
            </button>
          );
        })}
      </div>

      <div className="nonogram-layout">
        {/* Main Nonogram Board */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div className="hud-row">
            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="hud-stat">
                <Clock size={15} color="#38bdf8" />
                <span className="mono">{formatTime(elapsedSeconds)}</span>
              </div>
              <div className="hud-stat">
                <Sparkles size={15} color={puzzle.accentColor} />
                <span>{status === 'won' ? puzzle.title : `Puzzle ${puzzle.tier}`}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                className="btn-secondary"
                style={{ padding: '0.42rem 0.72rem', fontSize: '0.8rem' }}
                onClick={handleHint}
                disabled={status !== 'playing'}
              >
                <Lightbulb size={14} color="#fbbf24" />
                Petunjuk
              </button>
              <button
                className="btn-secondary"
                style={{ padding: '0.42rem 0.72rem', fontSize: '0.8rem' }}
                onClick={() => loadPuzzle(puzzle)}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>
          </div>

          {/* Clue + Pixel Grid */}
          <div className={`nonogram-board-frame nonogram-skin-${activeSkin.effectType}`}>
            <SkinEffectCanvas effectType={activeSkin.effectType} layer={3} opacity={0.46} />
            <div
              className="nonogram-matrix"
              style={{
                gridTemplateColumns: `${rowClueWidth}px minmax(0, 1fr)`,
                gridTemplateRows: `${colClueHeight}px minmax(0, 1fr)`,
              }}
            >
              {/* Top-left spacer */}
              <div className="nonogram-corner">
                <span className="mono" style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  {puzzle.size}×{puzzle.size}
                </span>
              </div>

              {/* Column Clues */}
              <div
                className="nonogram-col-clues"
                style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
              >
                {clues.colClues.map((clue, c) => (
                  <div
                    key={c}
                    className={`clue-col ${colSatisfied[c] ? 'satisfied' : ''}`}
                  >
                    {clue.map((n, idx) => (
                      <span key={idx} className="mono">
                        {n}
                      </span>
                    ))}
                  </div>
                ))}
              </div>

              {/* Row Clues */}
              <div
                className="nonogram-row-clues"
                style={{ gridTemplateRows: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
              >
                {clues.rowClues.map((clue, r) => (
                  <div
                    key={r}
                    className={`clue-row ${rowSatisfied[r] ? 'satisfied' : ''}`}
                  >
                    {clue.map((n, idx) => (
                      <span key={idx} className="mono">
                        {n}
                      </span>
                    ))}
                  </div>
                ))}
              </div>

              {/* Pixel Grid */}
              <div
                className="nonogram-grid"
                style={{
                  gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                  '--pixel-color': activeSkin.previewColors[1],
                } as React.CSSProperties}
                role="grid"
                aria-label="Papan Nonogram Pixel"
              >
                {grid.map((rowArr, r) =>
                  rowArr.map((mark, c) => {
                    const isMajorRight = puzzle.size === 10 && c === 4;
                    const isMajorBottom = puzzle.size === 10 && r === 4;
                    const classes = [
                      'nonogram-cell',
                      mark === 1 ? 'filled' : '',
                      mark === 2 ? 'crossed' : '',
                      isMajorRight ? 'major-right' : '',
                      isMajorBottom ? 'major-bottom' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        className={classes}
                        onPointerDown={(e) => handleCellPointerDown(e, r, c)}
                        onPointerEnter={() => handleCellPointerEnter(r, c)}
                        onContextMenu={(e) => handleRightClick(e, r, c)}
                        aria-label={`Baris ${r + 1} Kolom ${c + 1}`}
                      >
                        {mark === 2 && status !== 'won' ? <X size={13} strokeWidth={2.5} /> : null}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Mobile Quick Paint Bar directly under grid */}
          <div className="nono-mobile-tools">
            <button
              type="button"
              className={`action-btn ${tool === 'fill' ? 'active' : ''}`}
              onClick={() => setTool('fill')}
            >
              <Paintbrush size={16} />
              <span>Isi Piksel</span>
            </button>
            <button
              type="button"
              className={`action-btn ${tool === 'cross' ? 'active' : ''}`}
              onClick={() => setTool('cross')}
            >
              <X size={16} />
              <span>Tandai ✕</span>
            </button>
            <button
              type="button"
              className={`action-btn ${tool === 'erase' ? 'active' : ''}`}
              onClick={() => setTool('erase')}
            >
              <Eraser size={16} />
              <span>Hapus</span>
            </button>
          </div>
        </div>

        {/* Right Side: Tools & Puzzle Picker */}
        <aside className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="nono-desktop-tools">
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
              Alat Gambar (Bisa klik & geser)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              <button
                className={`action-btn ${tool === 'fill' ? 'active' : ''}`}
                onClick={() => setTool('fill')}
              >
                <Paintbrush size={17} />
                <span>Isi Piksel</span>
              </button>
              <button
                className={`action-btn ${tool === 'cross' ? 'active' : ''}`}
                onClick={() => setTool('cross')}
              >
                <X size={17} />
                <span>Tandai ✕</span>
              </button>
              <button
                className={`action-btn ${tool === 'erase' ? 'active' : ''}`}
                onClick={() => setTool('erase')}
              >
                <Eraser size={17} />
                <span>Hapus</span>
              </button>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Pilih Puzzle ({tier})
              </span>
              <button
                className="btn-secondary"
                style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem' }}
                onClick={() => loadPuzzle(generateRandomNonogramPuzzle(tier))}
              >
                <Shuffle size={13} />
                Acak Pola
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {tierPuzzles.map((item, idx) => {
                const isSolved = progress.stats.nonogramSolvedIds.includes(item.id);
                const isCurrent = puzzle.id === item.id;
                return (
                  <button
                    key={item.id}
                    className={isCurrent ? 'btn-primary' : 'btn-secondary'}
                    style={{
                      justifyContent: 'space-between',
                      padding: '0.58rem 0.85rem',
                      fontSize: '0.84rem',
                    }}
                    onClick={() => loadPuzzle(item)}
                  >
                    <span>
                      {isSolved ? item.title : `Misteri Piksel #${idx + 1}`}
                    </span>
                    {isSolved ? (
                      <CheckCircle2 size={15} color={isCurrent ? '#fff' : '#4ade80'} />
                    ) : (
                      <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>{item.tier}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              padding: '0.75rem',
              borderRadius: 12,
              background: 'rgba(7, 11, 20, 0.7)',
              border: '1px solid rgba(148, 163, 184, 0.14)',
              fontSize: '0.78rem',
              color: '#94a3b8',
              lineHeight: 1.5,
            }}
          >
            <strong>Cara Bermain:</strong> Angka di tepi menunjukkan jumlah blok piksel berurutan pada baris atau kolom tersebut. Angka yang sudah tepat akan otomatis menyala hijau. Klik kanan untuk menandai ✕ dengan cepat.
          </div>
        </aside>
      </div>

      {/* Win Modal */}
      {status === 'won' && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ textAlign: 'center', marginBottom: '1.1rem' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  margin: '0 auto 0.7rem',
                  borderRadius: '50%',
                  background: 'rgba(236, 72, 153, 0.16)',
                  border: '1px solid rgba(244, 114, 182, 0.45)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Trophy size={26} color="#f472b6" />
              </div>
              <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.4rem', fontWeight: 800 }}>
                Karya Piksel Terungkap: {puzzle.title}!
              </h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
                Diselesaikan dalam waktu <strong className="mono">{formatTime(elapsedSeconds)}</strong>.
              </p>
            </div>

            {winOutcome && winOutcome.newlyUnlockedAchievements.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.45rem' }}>
                  ✨ Achievement & Skin Baru Terbuka!
                </div>
                {winOutcome.newlyUnlockedAchievements.map((ach) => {
                  const skin = getSkinById(ach.skinRewardId);
                  const rarity = RARITY_META[skin.rarity];
                  const equipped = progress.equippedSkinByGame[skin.gameId] === skin.id;
                  return (
                    <div
                      key={ach.id}
                      style={{
                        padding: '0.68rem 0.85rem',
                        borderRadius: 12,
                        background: 'rgba(7, 11, 20, 0.8)',
                        border: `1px solid ${rarity.borderGlow}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        marginBottom: '0.45rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>{ach.title}</div>
                        <div style={{ fontSize: '0.75rem', color: rarity.color }}>
                          Hadiah Skin: {skin.name} ({rarity.label})
                        </div>
                      </div>
                      <button
                        className={equipped ? 'btn-secondary' : 'btn-primary'}
                        style={{ padding: '0.38rem 0.7rem', fontSize: '0.75rem' }}
                        disabled={equipped}
                        onClick={() => onEquipSkin(skin.id)}
                      >
                        {equipped ? 'Terpasang' : 'Pasang'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  const nextUnsolved =
                    NONOGRAM_PUZZLES.find(
                      (p) => p.id !== puzzle.id && !progress.stats.nonogramSolvedIds.includes(p.id)
                    ) ?? generateRandomNonogramPuzzle(tier);
                  loadPuzzle(nextUnsolved);
                }}
              >
                Puzzle Berikutnya
              </button>
              <button className="btn-secondary" onClick={() => loadPuzzle(puzzle)}>
                Ulangi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
