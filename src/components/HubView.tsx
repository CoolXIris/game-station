import { ArrowRight, CheckCircle2, Lock, Play, Sparkles, Trophy } from 'lucide-react';
import { GAME_HUB_ENTRIES } from '../games/registry';
import { DIFFICULTY_CONFIG, isDifficultyUnlocked } from '../games/sudoku/engine';
import { ACHIEVEMENTS } from '../systems/achievements';
import { GAME_SKINS, getSkinById } from '../systems/skins';
import type {
  PlayableGameId,
  PlayerProgressState,
  SudokuSavedGame,
} from '../types/gameStation';
import { DIFFICULTY_ORDER } from '../types/gameStation';
import { GameCardPreview } from './GameCardPreview';

interface HubViewProps {
  progress: PlayerProgressState;
  savedGame: SudokuSavedGame | null;
  onPlayGame: (gameId: PlayableGameId, resumeSaved?: boolean) => void;
  onOpenAchievements: () => void;
  onOpenSkins: () => void;
}

function getGameQuickStat(gameId: PlayableGameId, progress: PlayerProgressState): string {
  const skin = getSkinById(progress.equippedSkinByGame[gameId]);
  if (gameId === 'sudoku') {
    const wins = Object.values(progress.stats.winsByDifficulty).reduce((a, b) => a + b, 0);
    return `${wins}× Menang • Skin: ${skin.name}`;
  }
  if (gameId === 'minesweeper') {
    const wins = Object.values(progress.stats.minesweeperWinsByDifficulty).reduce((a, b) => a + b, 0);
    return `${wins}× Menang • Skin: ${skin.name}`;
  }
  if (gameId === 'nonogram') {
    return `${progress.stats.nonogramSolvedIds.length} Puzzle • Skin: ${skin.name}`;
  }
  return `Rekor ${progress.stats.typingBestWpm} WPM • Skin: ${skin.name}`;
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
        <div className="hero-glow-orb" aria-hidden="true" />
        <div>
          <span className="hero-tag">
            <Sparkles size={14} />
            Selamat Datang di Game Station
          </span>
          <h1 className="hero-title">
            Mainkan Game Favorit, Buka Tantangan & Koleksi Skin Khusus
          </h1>
          <p className="hero-desc">
            Jelajahi Sudoku, Minesweeper, Nonogram, dan TypeBlaster Cyber. Raih achievement
            di setiap game untuk membuka skin unik dengan efek visual dan audio khas masing-masing.
          </p>

          <div className="hero-cta-row">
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
              Pencapaian ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
            </button>
          </div>
        </div>

        <div className="hero-stats-card">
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

          <div className="hero-kpi-grid">
            <div className="hero-kpi-tile">
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Total Menang</div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#38bdf8' }}>
                {progress.stats.totalWins}
              </div>
            </div>
            <button
              type="button"
              className="hero-kpi-tile hero-kpi-btn"
              onClick={onOpenAchievements}
            >
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Achievement</div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fbbf24' }}>
                {progress.unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </div>
            </button>
            <button
              type="button"
              className="hero-kpi-tile hero-kpi-btn"
              onClick={onOpenSkins}
            >
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Skin Game</div>
              <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#c084fc' }}>
                {progress.unlockedSkins.length}/{GAME_SKINS.length}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Games Directory */}
      <div className="hub-section-header">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.28rem', fontWeight: 800 }}>Daftar Game Arcade</h2>
          <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Pilih game dan mulai kumpulkan skin eksklusif tiap game
          </span>
        </div>
        <span className="hub-count-badge mono">4 Game Aktif</span>
      </div>

      <section className="hub-grid">
        {GAME_HUB_ENTRIES.map((game) => {
          const playableGameId =
            game.id === 'sudoku' ||
            game.id === 'minesweeper' ||
            game.id === 'nonogram' ||
            game.id === 'typing-shooter'
              ? game.id
              : null;
          const playable = game.status === 'playable' && playableGameId !== null;
          return (
            <article key={game.id} className={`glass-card game-card ${playable ? 'playable' : ''}`}>
              <div>
                <div className="game-card-banner" style={{ background: game.accentGradient }}>
                  <GameCardPreview gameId={game.id} />
                  <span
                    className={`game-status-pill ${playable ? 'live' : 'soon'}`}
                  >
                    {game.badge}
                  </span>
                </div>

                <h3 style={{ margin: '0.95rem 0 0.25rem', fontSize: '1.16rem', fontWeight: 800 }}>
                  {game.title}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 600, marginBottom: '0.45rem' }}>
                  {game.tagline}
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.55 }}>
                  {game.description}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {playableGameId && (
                  <div className="game-card-stat">
                    <Sparkles size={13} color="#c084fc" />
                    <span>{getGameQuickStat(playableGameId, progress)}</span>
                  </div>
                )}

                {playable ? (
                  <button
                    className="btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      if (playableGameId) onPlayGame(playableGameId, false);
                    }}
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
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
