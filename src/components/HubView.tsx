import { ArrowRight, CheckCircle2, Lock, Play, Sparkles, Trophy } from 'lucide-react';
import { GAME_HUB_ENTRIES } from '../games/registry';
import { DIFFICULTY_CONFIG, isDifficultyUnlocked } from '../games/sudoku/engine';
import { ACHIEVEMENTS } from '../systems/achievements';
import { BOARD_SKINS } from '../systems/skins';
import type { PlayerProgressState, SudokuSavedGame } from '../types/gameStation';
import { DIFFICULTY_ORDER } from '../types/gameStation';

interface HubViewProps {
  progress: PlayerProgressState;
  savedGame: SudokuSavedGame | null;
  onPlayGame: (gameId: 'sudoku' | 'minesweeper' | 'nonogram', resumeSaved?: boolean) => void;
  onOpenAchievements: () => void;
  onOpenSkins: () => void;
}

export function HubView({
  progress,
  savedGame,
  onPlayGame,
  onOpenAchievements,
  onOpenSkins,
}: HubViewProps) {
  const hasResumable = savedGame !== null && savedGame.status === 'playing';

  return (
    <div>
      {/* Hero Banner */}
      <section className="glass-card hero-banner">
        <div>
          <span className="hero-tag">
            <Sparkles size={14} />
            Selamat Datang di Game Station
          </span>
          <h1 className="hero-title">
            Mainkan Game Klasik, Buka Tingkat Kesulitan & Koleksi Skin Epik
          </h1>
          <p className="hero-desc">
            Mulai petualanganmu di <strong>Sudoku Master</strong>. Selesaikan tingkat{' '}
            <em>Mudah</em> untuk membuka <em>Sedang</em>, lalu terus mendaki hingga{' '}
            <em>Master</em>. Raih berbagai achievement untuk membuka skin papan dengan efek visual yang semakin memukau!
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {hasResumable ? (
              <>
                <button className="btn-primary" onClick={() => onPlayGame('sudoku', true)}>
                  <Play size={16} />
                  Lanjutkan Sudoku ({DIFFICULTY_CONFIG[savedGame.difficulty].label})
                </button>
                <button className="btn-secondary" onClick={() => onPlayGame('sudoku', false)}>
                  Pilih Tingkat Kesulitan
                </button>
              </>
            ) : (
              <button className="btn-primary" onClick={() => onPlayGame('sudoku', false)}>
                <Play size={16} />
                Mainkan Sudoku Sekarang
              </button>
            )}
            <button className="btn-secondary" onClick={onOpenAchievements}>
              <Trophy size={16} />
              Lihat Pencapaian ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
            </button>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(7, 11, 20, 0.65)',
            border: '1px solid rgba(148, 163, 184, 0.16)',
            borderRadius: 16,
            padding: '1.15rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#e2e8f0' }}>
              Progresi Level Sudoku
            </span>
            <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
              Buka bertahap
            </span>
          </div>

          <div className="progression-stepper">
            {DIFFICULTY_ORDER.map((diff) => {
              const meta = DIFFICULTY_CONFIG[diff];
              const unlocked = isDifficultyUnlocked(diff, progress.stats);
              const wins = progress.stats.winsByDifficulty[diff];
              return (
                <div
                  key={diff}
                  className={`step-node ${wins > 0 ? 'completed' : unlocked ? 'unlocked' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
                    {wins > 0 ? (
                      <CheckCircle2 size={16} color="#4ade80" />
                    ) : unlocked ? (
                      <Play size={15} color={meta.accentColor} />
                    ) : (
                      <Lock size={15} color="#64748b" />
                    )}
                  </div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700 }}>{meta.label}</div>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: 2 }}>
                    {wins > 0 ? `${wins}× menang` : unlocked ? 'Terbuka' : 'Terkunci'}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.6rem',
              marginTop: '0.9rem',
            }}
          >
            <div style={{ padding: '0.6rem', borderRadius: 10, background: 'rgba(15, 23, 42, 0.7)' }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Total Menang</div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#38bdf8' }}>
                {progress.stats.totalWins}
              </div>
            </div>
            <div
              onClick={onOpenAchievements}
              style={{ padding: '0.6rem', borderRadius: 10, background: 'rgba(15, 23, 42, 0.7)', cursor: 'pointer' }}
            >
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Achievement</div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fbbf24' }}>
                {progress.unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </div>
            </div>
            <div
              onClick={onOpenSkins}
              style={{ padding: '0.6rem', borderRadius: 10, background: 'rgba(15, 23, 42, 0.7)', cursor: 'pointer' }}
            >
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Skin Papan</div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#c084fc' }}>
                {progress.unlockedSkins.length}/{BOARD_SKINS.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Games Directory */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.95rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Daftar Game</h2>
        <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          Arsitektur modular siap ditambah game baru
        </span>
      </div>

      <section className="hub-grid">
        {GAME_HUB_ENTRIES.map((game) => {
          const playable = game.status === 'playable';
          return (
            <article key={game.id} className={`glass-card game-card ${playable ? 'playable' : ''}`}>
              <div>
                <div className="game-card-banner" style={{ background: game.accentGradient }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.25rem 0.6rem',
                      borderRadius: 999,
                      background: 'rgba(0, 0, 0, 0.35)',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    {game.badge}
                  </span>
                </div>
                <h3 style={{ margin: '0.95rem 0 0.25rem', fontSize: '1.15rem', fontWeight: 800 }}>
                  {game.title}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 600, marginBottom: '0.5rem' }}>
                  {game.tagline}
                </div>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.55 }}>
                  {game.description}
                </p>
              </div>

              {playable ? (
                <button
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() =>
                    onPlayGame(
                      game.id === 'minesweeper'
                        ? 'minesweeper'
                        : game.id === 'nonogram'
                          ? 'nonogram'
                          : 'sudoku',
                      false
                    )
                  }
                >
                  <span>Mainkan Sekarang</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button className="btn-secondary" style={{ width: '100%' }} disabled>
                  <Lock size={15} />
                  <span>Dalam Pengembangan</span>
                </button>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
