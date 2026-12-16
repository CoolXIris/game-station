import {
  Bomb,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  Pickaxe,
  RotateCcw,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  chordRevealMinesweeperCell,
  countMinesweeperFlags,
  createEmptyMinesweeperBoard,
  isMinesweeperUnlocked,
  MINESWEEPER_CONFIGS,
  placeMinesSafely,
  revealMinesweeperCell,
  toggleMinesweeperFlag,
} from '../games/minesweeper/engine';
import type { MinesweeperWinOutcome } from '../systems/progressStorage';
import { getSkinById, RARITY_META } from '../systems/skins';
import { playGameSound } from '../systems/soundEffects';
import type {
  MinesweeperCell,
  MinesweeperDifficulty,
  PlayerProgressState,
} from '../types/gameStation';
import { MINESWEEPER_ORDER } from '../types/gameStation';
import { SkinEffectCanvas } from './SkinEffectCanvas';
import { SkinAudioTrack } from './SkinAudioTrack';

interface MinesweeperViewProps {
  progress: PlayerProgressState;
  onGameWon: (result: {
    difficulty: MinesweeperDifficulty;
    durationSeconds: number;
  }) => MinesweeperWinOutcome;
  onGameLost: () => void;
  onEquipSkin: (skinId: string) => void;
}

const NUMBER_COLORS: Record<number, string> = {
  1: '#38bdf8',
  2: '#34d399',
  3: '#fb7185',
  4: '#a78bfa',
  5: '#fbbf24',
  6: '#2dd4bf',
  7: '#f472b6',
  8: '#e2e8f0',
};

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MinesweeperView({
  progress,
  onGameWon,
  onGameLost,
  onEquipSkin,
}: MinesweeperViewProps) {
  const [difficulty, setDifficulty] = useState<MinesweeperDifficulty>('pemula');
  const [board, setBoard] = useState<MinesweeperCell[][]>(() =>
    createEmptyMinesweeperBoard(
      MINESWEEPER_CONFIGS.pemula.rows,
      MINESWEEPER_CONFIGS.pemula.cols
    )
  );
  const [minesPlaced, setMinesPlaced] = useState(false);
  const [status, setStatus] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);
  const [winOutcome, setWinOutcome] = useState<MinesweeperWinOutcome | null>(null);

  const config = MINESWEEPER_CONFIGS[difficulty];
  const activeSkin = getSkinById(progress.equippedSkinByGame.minesweeper);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const startNewGame = useCallback((diff: MinesweeperDifficulty) => {
    playGameSound('start', activeSkin.id);
    const cfg = MINESWEEPER_CONFIGS[diff];
    setDifficulty(diff);
    setBoard(createEmptyMinesweeperBoard(cfg.rows, cfg.cols));
    setMinesPlaced(false);
    setStatus('idle');
    setElapsedSeconds(0);
    setWinOutcome(null);
  }, [activeSkin.id]);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (status === 'won' || status === 'lost') return;

      if (flagMode) {
        if (!minesPlaced) return;
        if (!board[row][col].isRevealed) playGameSound('flag', activeSkin.id);
        setBoard((prev) => toggleMinesweeperFlag(prev, row, col));
        return;
      }

      let currentBoard = board;
      if (!minesPlaced) {
        currentBoard = placeMinesSafely(board, config.mines, row, col);
        setMinesPlaced(true);
        setStatus('playing');
      }

      const cell = currentBoard[row][col];
      if (cell.isFlagged) return;

      const result = cell.isRevealed
        ? chordRevealMinesweeperCell(currentBoard, row, col)
        : revealMinesweeperCell(currentBoard, row, col);

      setBoard(result.nextBoard);

      if (result.hitMine) {
        playGameSound('damage', activeSkin.id);
        playGameSound('lose', activeSkin.id);
        setStatus('lost');
        onGameLost();
      } else if (result.won) {
        playGameSound('win', activeSkin.id);
        setStatus('won');
        const outcome = onGameWon({
          difficulty,
          durationSeconds: elapsedSeconds,
        });
        setWinOutcome(outcome);
      } else {
        playGameSound('reveal', activeSkin.id);
      }
    },
    [
      status,
      flagMode,
      minesPlaced,
      board,
      config.mines,
      difficulty,
      elapsedSeconds,
      onGameLost,
      onGameWon,
      activeSkin.id,
    ]
  );

  const handleCellRightClick = useCallback(
    (e: React.MouseEvent, row: number, col: number) => {
      e.preventDefault();
      if (status === 'won' || status === 'lost' || !minesPlaced) return;
      if (!board[row][col].isRevealed) playGameSound('flag', activeSkin.id);
      setBoard((prev) => toggleMinesweeperFlag(prev, row, col));
    },
    [status, minesPlaced, board, activeSkin.id]
  );

  const flagsCount = countMinesweeperFlags(board);
  const remainingMines = config.mines - flagsCount;

  return (
    <div>
      <SkinAudioTrack skinId={activeSkin.id} active={status === 'playing'} />
      {/* Difficulty Bar */}
      <div
        className="difficulty-bar"
        style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
        role="group"
        aria-label="Tingkat Kesulitan Minesweeper"
      >
        {MINESWEEPER_ORDER.map((diff) => {
          const cfg = MINESWEEPER_CONFIGS[diff];
          const unlocked = isMinesweeperUnlocked(diff, progress.stats);
          const wins = progress.stats.minesweeperWinsByDifficulty[diff];
          const fastest = progress.stats.minesweeperFastestByDifficulty[diff];
          const active = difficulty === diff;

          return (
            <button
              key={diff}
              className={`diff-pill ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''}`}
              style={{ '--diff-accent': cfg.accentColor } as React.CSSProperties}
              disabled={!unlocked}
              onClick={() => startNewGame(diff)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800, fontSize: '0.94rem' }}>{cfg.label}</span>
                {unlocked ? (
                  wins > 0 ? (
                    <CheckCircle2 size={15} color="#4ade80" />
                  ) : (
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: cfg.accentColor,
                      }}
                    />
                  )
                ) : (
                  <Lock size={14} color="#64748b" />
                )}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                {unlocked
                  ? fastest !== null
                    ? `${cfg.mines} ranjau • Terbaik ${formatTime(fastest)}`
                    : `${cfg.mines} ranjau • ${wins}× menang`
                  : `Butuh 1× ${MINESWEEPER_CONFIGS[cfg.requiredPrevious!].label}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Board Area */}
      <div
        className="glass-card"
        style={{
          maxWidth: difficulty === 'elit' ? 660 : 540,
          margin: '0 auto',
          padding: '1.25rem',
        }}
      >
        {/* Top HUD */}
        <div className="hud-row">
          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <div className="hud-stat">
              <Bomb size={15} color="#fb7185" />
              <span>
                Ranjau: <strong className="mono">{remainingMines}</strong>
              </span>
            </div>
            <div className="hud-stat">
              <Clock size={15} color="#38bdf8" />
              <span className="mono">{formatTime(elapsedSeconds)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              className={flagMode ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '0.42rem 0.78rem', fontSize: '0.8rem' }}
              onClick={() => setFlagMode((v) => !v)}
              title="Beralih antara mode Gali dan pasang Bendera"
            >
              {flagMode ? <Flag size={14} /> : <Pickaxe size={14} />}
              {flagMode ? 'Mode Bendera' : 'Mode Gali'}
            </button>
            <button
              className="btn-secondary"
              style={{ padding: '0.42rem 0.78rem', fontSize: '0.8rem' }}
              onClick={() => startNewGame(difficulty)}
            >
              <RotateCcw size={14} />
              Ulangi
            </button>
          </div>
        </div>

        {/* Cyber Grid */}
        <div className={`cyber-mine-shell mine-skin-${activeSkin.effectType}`}>
          <SkinEffectCanvas effectType={activeSkin.effectType} layer={3} opacity={0.46} />
          <div className="cyber-mine-scroll">
            <div
              className={`cyber-mine-grid ${difficulty === 'elit' ? 'is-elit' : ''}`}
              style={{
                gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${config.rows}, minmax(0, 1fr))`,
              }}
              role="grid"
              aria-label="Papan Minesweeper Cyber"
            >
            {board.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const classes = [
                  'mine-cell',
                  cell.isRevealed ? 'revealed' : 'covered',
                  cell.isFlagged && !cell.isRevealed ? 'flagged' : '',
                  cell.exploded ? 'exploded' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    className={classes}
                    onClick={() => handleCellClick(r, c)}
                    onContextMenu={(e) => handleCellRightClick(e, r, c)}
                    style={{
                      color:
                        cell.isRevealed && !cell.isMine && cell.adjacentMines > 0
                          ? NUMBER_COLORS[cell.adjacentMines]
                          : undefined,
                      fontSize:
                        difficulty === 'elit'
                          ? 'clamp(0.75rem, 1.5vw, 0.9rem)'
                          : 'clamp(0.85rem, 2vw, 1.15rem)',
                    }}
                    aria-label={`Sel ${r + 1},${c + 1}`}
                  >
                    {!cell.isRevealed ? (
                      cell.isFlagged ? (
                        <Flag size={difficulty === 'elit' ? 12 : 15} color="#fb7185" fill="#fb7185" />
                      ) : null
                    ) : cell.isMine ? (
                      <Bomb size={difficulty === 'elit' ? 13 : 16} color={cell.exploded ? '#fff' : '#fb7185'} />
                    ) : cell.adjacentMines > 0 ? (
                      cell.adjacentMines
                    ) : null}
                  </button>
                );
              })
            )}
            </div>
          </div>
        </div>

        {/* Mobile Thumb Mode Bar */}
        <div className="mine-mobile-bar">
          <button
            type="button"
            className={!flagMode ? 'btn-primary' : 'btn-secondary'}
            style={{ flex: 1, padding: '0.6rem 0.75rem', fontSize: '0.84rem' }}
            onClick={() => setFlagMode(false)}
          >
            <Pickaxe size={15} />
            <span>Gali Petak</span>
          </button>
          <button
            type="button"
            className={flagMode ? 'btn-primary' : 'btn-secondary'}
            style={{ flex: 1, padding: '0.6rem 0.75rem', fontSize: '0.84rem' }}
            onClick={() => setFlagMode(true)}
          >
            <Flag size={15} />
            <span>Pasang Bendera</span>
          </button>
        </div>

        <p style={{ margin: '0.85rem 0 0', fontSize: '0.78rem', color: '#94a3b8', textAlign: 'center' }}>
          Klik kiri untuk membuka petak (klik angka terbuka untuk membuka tetangga cepat). Klik kanan atau aktifkan{' '}
          <strong>Mode Bendera</strong> untuk menandai ranjau.
        </p>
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
                  background: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(52, 211, 153, 0.45)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Trophy size={26} color="#34d399" />
              </div>
              <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.4rem', fontWeight: 800 }}>
                Sektor Aman! ({config.label})
              </h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
                Seluruh {config.mines} ranjau cyber berhasil dideteksi dalam{' '}
                <strong className="mono">{formatTime(elapsedSeconds)}</strong>.
              </p>
            </div>

            {winOutcome?.newlyUnlockedDifficulty && (
              <div
                style={{
                  padding: '0.8rem 1rem',
                  borderRadius: 14,
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  marginBottom: '0.9rem',
                }}
              >
                <div style={{ fontWeight: 800, color: '#38bdf8', fontSize: '0.9rem' }}>
                  🔓 Sektor Baru Terbuka: {MINESWEEPER_CONFIGS[winOutcome.newlyUnlockedDifficulty].label}!
                </div>
              </div>
            )}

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
              {winOutcome?.newlyUnlockedDifficulty && (
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => startNewGame(winOutcome.newlyUnlockedDifficulty!)}
                >
                  Main {MINESWEEPER_CONFIGS[winOutcome.newlyUnlockedDifficulty].label}
                </button>
              )}
              <button
                className={winOutcome?.newlyUnlockedDifficulty ? 'btn-secondary' : 'btn-primary'}
                style={{ flex: 1 }}
                onClick={() => startNewGame(difficulty)}
              >
                Main Lagi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lost Modal */}
      {status === 'lost' && (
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
              <ShieldAlert size={26} color="#fb7185" />
            </div>
            <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.35rem', fontWeight: 800 }}>
              Ranjau Terpicu!
            </h2>
            <p style={{ margin: '0 0 1.2rem', color: '#94a3b8', fontSize: '0.9rem' }}>
              Klik di atas ranjau memicu ledakan sistem. Coba kembali dengan papan baru!
            </p>
            <button
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => startNewGame(difficulty)}
            >
              <RotateCcw size={16} />
              Main Ulang ({config.label})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
