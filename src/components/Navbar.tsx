import { Bomb, Gamepad2, Grid3X3, Palette, Shapes, Sparkles, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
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

export function Navbar({ activeTab, onChangeTab, progress }: NavbarProps) {
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const activeGameId: PlayableGameId =
    activeTab === 'sudoku' ||
    activeTab === 'minesweeper' ||
    activeTab === 'nonogram' ||
    activeTab === 'typing-shooter'
      ? activeTab
      : 'sudoku';
  const activeSkin = getSkinById(progress.equippedSkinByGame[activeGameId]);
  const rarity = RARITY_META[activeSkin.rarity];

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playGameSound('ui');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => onChangeTab('hub')}>
          <div className="brand-logo">
            <Gamepad2 size={22} color="#ffffff" />
          </div>
          <div>
            <span className="brand-title">Game Station</span>
            <span className="brand-sub">Portal Game Web Interaktif</span>
          </div>
        </button>

        <nav className="nav-tabs" aria-label="Navigasi Utama">
          <button
            className={`nav-tab ${activeTab === 'hub' ? 'active' : ''}`}
            onClick={() => onChangeTab('hub')}
          >
            <Gamepad2 size={16} />
            <span>Hub Game</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'sudoku' ? 'active' : ''}`}
            onClick={() => onChangeTab('sudoku')}
          >
            <Grid3X3 size={16} />
            <span>Sudoku</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'minesweeper' ? 'active' : ''}`}
            onClick={() => onChangeTab('minesweeper')}
          >
            <Bomb size={16} />
            <span>Minesweeper</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'nonogram' ? 'active' : ''}`}
            onClick={() => onChangeTab('nonogram')}
          >
            <Shapes size={16} />
            <span>Nonogram</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'typing-shooter' ? 'active' : ''}`}
            onClick={() => onChangeTab('typing-shooter')}
          >
            <Zap size={16} />
            <span>TypeBlaster</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'achievements' ? 'active' : ''}`}
            onClick={() => onChangeTab('achievements')}
          >
            <Trophy size={16} />
            <span>Pencapaian</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'skins' ? 'active' : ''}`}
            onClick={() => onChangeTab('skins')}
          >
            <Palette size={16} />
            <span>Koleksi Skin</span>
          </button>
        </nav>

        <div className="nav-tools">
          <div className="nav-pill">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#f8fafc', fontWeight: 700 }}>
              <Trophy size={14} color="#fbbf24" />
              {progress.stats.totalWins} Menang
            </span>
            <span style={{ opacity: 0.3 }}>•</span>
            <span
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
    </header>
  );
}
