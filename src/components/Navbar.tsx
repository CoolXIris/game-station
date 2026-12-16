import {
  Bomb,
  ChevronDown,
  Gamepad2,
  Grid3X3,
  Palette,
  Shapes,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { getSkinById, RARITY_META } from '../systems/skins';
import { isSoundEnabled, playGameSound, setSoundEnabled } from '../systems/soundEffects';
import type { PlayableGameId, PlayerProgressState } from '../types/gameStation';

export type ActiveTab = PlayableGameId | 'hub' | 'achievements' | 'skins';

interface NavbarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  progress: PlayerProgressState;
}

const GAME_NAV_ITEMS: Array<{
  id: PlayableGameId;
  label: string;
  shortLabel: string;
  accent: string;
}> = [
  { id: 'sudoku', label: 'Sudoku Master', shortLabel: 'Sudoku', accent: '#6366f1' },
  { id: 'minesweeper', label: 'Minesweeper Cyber', shortLabel: 'Minesweeper', accent: '#10b981' },
  { id: 'nonogram', label: 'Nonogram Pixel', shortLabel: 'Nonogram', accent: '#ec4899' },
  { id: 'typing-shooter', label: 'TypeBlaster Cyber', shortLabel: 'TypeBlaster', accent: '#38bdf8' },
];

function GameIcon({ id, size = 16 }: { id: PlayableGameId; size?: number }) {
  if (id === 'sudoku') return <Grid3X3 size={size} />;
  if (id === 'minesweeper') return <Bomb size={size} />;
  if (id === 'nonogram') return <Shapes size={size} />;
  return <Zap size={size} />;
}

export function Navbar({ activeTab, onChangeTab, progress }: NavbarProps) {
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [mobileGameMenuOpen, setMobileGameMenuOpen] = useState(false);

  const isGameTab =
    activeTab === 'sudoku' ||
    activeTab === 'minesweeper' ||
    activeTab === 'nonogram' ||
    activeTab === 'typing-shooter';

  const activeGameId: PlayableGameId = isGameTab ? activeTab : 'sudoku';
  const activeSkin = getSkinById(progress.equippedSkinByGame[activeGameId]);
  const rarity = RARITY_META[activeSkin.rarity];

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playGameSound('ui');
  };

  const selectTab = (tab: ActiveTab) => {
    setMobileGameMenuOpen(false);
    onChangeTab(tab);
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <button className="brand" onClick={() => selectTab('hub')}>
            <div className="brand-logo">
              <Gamepad2 size={21} color="#ffffff" />
            </div>
            <div>
              <span className="brand-title">Game Station</span>
              <span className="brand-sub">Portal Arcade & Puzzle</span>
            </div>
          </button>

          {/* Desktop & Tablet Navigation (zero scrollbar, wraps cleanly on tablet) */}
          <nav className="nav-tabs" aria-label="Navigasi Utama">
            <button
              className={`nav-tab ${activeTab === 'hub' ? 'active' : ''}`}
              onClick={() => selectTab('hub')}
            >
              <Gamepad2 size={15} />
              <span>Hub</span>
            </button>
            {GAME_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`nav-tab ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => selectTab(item.id)}
              >
                <GameIcon id={item.id} size={15} />
                <span>{item.shortLabel}</span>
              </button>
            ))}
            <button
              className={`nav-tab ${activeTab === 'achievements' ? 'active' : ''}`}
              onClick={() => selectTab('achievements')}
            >
              <Trophy size={15} />
              <span>Pencapaian</span>
            </button>
            <button
              className={`nav-tab ${activeTab === 'skins' ? 'active' : ''}`}
              onClick={() => selectTab('skins')}
            >
              <Palette size={15} />
              <span>Skin</span>
            </button>
          </nav>

          <div className="nav-tools">
            <div className="nav-pill">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#f8fafc', fontWeight: 700 }}>
                <Trophy size={14} color="#fbbf24" />
                {progress.stats.totalWins}
              </span>
              <span className="nav-pill-sep" style={{ opacity: 0.3 }}>•</span>
              <span
                className="nav-pill-skin"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  color: rarity.color,
                  fontWeight: 600,
                }}
                title={`Skin Aktif: ${activeSkin.name}`}
              >
                <Sparkles size={14} />
                {activeSkin.name}
              </span>
            </div>

            <button
              type="button"
              className="sound-toggle"
              aria-label={soundOn ? 'Matikan audio game' : 'Aktifkan audio game'}
              aria-pressed={soundOn}
              title={soundOn ? 'Efek suara dan musik aktif' : 'Efek suara dan musik nonaktif'}
              onClick={toggleSound}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
          </div>
        </div>

        {/* Mobile Quick Game Switcher Strip when inside a game */}
        {isGameTab && (
          <div className="mobile-game-strip" aria-label="Pindah Cepat Game">
            {GAME_NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-game-chip ${active ? 'active' : ''}`}
                  style={{ '--chip-accent': item.accent } as React.CSSProperties}
                  onClick={() => selectTab(item.id)}
                >
                  <GameIcon id={item.id} size={13} />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Mobile Bottom Sheet for picking a game */}
      {mobileGameMenuOpen && (
        <div
          className="mobile-sheet-backdrop"
          onClick={() => setMobileGameMenuOpen(false)}
          role="dialog"
          aria-label="Pilih Game"
        >
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <span style={{ fontWeight: 800, fontSize: '1rem' }}>Pilih Game</span>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                onClick={() => setMobileGameMenuOpen(false)}
              >
                Tutup
              </button>
            </div>
            <div className="mobile-sheet-grid">
              {GAME_NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`mobile-sheet-item ${active ? 'active' : ''}`}
                    style={{ '--chip-accent': item.accent } as React.CSSProperties}
                    onClick={() => selectTab(item.id)}
                  >
                    <div
                      className="mobile-sheet-icon"
                      style={{ background: `${item.accent}24`, color: item.accent, borderColor: `${item.accent}55` }}
                    >
                      <GameIcon id={item.id} size={20} />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#f8fafc' }}>{item.label}</div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        {active ? 'Sedang dimainkan' : 'Ketuk untuk main'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Portrait Bottom Dock */}
      <nav className="mobile-bottom-dock" aria-label="Navigasi Mobile">
        <button
          type="button"
          className={`dock-btn ${activeTab === 'hub' ? 'active' : ''}`}
          onClick={() => selectTab('hub')}
        >
          <Gamepad2 size={19} />
          <span>Hub</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${isGameTab ? 'active' : ''}`}
          onClick={() => setMobileGameMenuOpen((v) => !v)}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            <GameIcon id={activeGameId} size={19} />
            <ChevronDown size={12} style={{ transform: mobileGameMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
          </div>
          <span>Game</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeTab === 'achievements' ? 'active' : ''}`}
          onClick={() => selectTab('achievements')}
        >
          <Trophy size={19} />
          <span>Prestasi</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeTab === 'skins' ? 'active' : ''}`}
          onClick={() => selectTab('skins')}
        >
          <Palette size={19} />
          <span>Skin</span>
        </button>
      </nav>
    </>
  );
}
