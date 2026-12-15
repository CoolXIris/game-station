import { Bomb, Check, Crosshair, Grid3X3, Lock, Palette, Shapes, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ACHIEVEMENTS } from '../systems/achievements';
import { GAME_LABELS, GAME_SKINS, RARITY_META } from '../systems/skins';
import type { GameSkin, PlayableGameId, PlayerProgressState } from '../types/gameStation';
import { SkinEffectCanvas } from './SkinEffectCanvas';

interface SkinsGalleryViewProps {
  progress: PlayerProgressState;
  onEquipSkin: (skinId: string) => void;
  onGoToAchievements: () => void;
}

const MINI_PREVIEW_CELLS = [
  5, 0, 8,
  0, 4, 0,
  9, 0, 2,
];

const NONOGRAM_PREVIEW = [1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];

function SkinPreview({ skin }: { skin: GameSkin }) {
  const accent = skin.previewColors[1];
  const secondary = skin.previewColors[2];
  const frameStyle: React.CSSProperties = {
    height: 132,
    marginBottom: '0.85rem',
    padding: 12,
    borderRadius: 14,
    overflow: 'hidden',
  };

  if (skin.gameId === 'sudoku') {
    return (
      <div className={`sudoku-board-shell skin-${skin.effectType}`} style={frameStyle}>
        <SkinEffectCanvas effectType={skin.effectType} layer={3} opacity={0.56} />
        <div
          className="sudoku-grid"
          style={{
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
            aspectRatio: '3 / 2',
            borderRadius: 8,
          }}
        >
          {MINI_PREVIEW_CELLS.map((val, idx) => {
            const isSelected = idx === 4;
            const isPeer = idx === 1 || idx === 3 || idx === 5 || idx === 7;
            return (
              <div
                key={idx}
                className={`sudoku-cell ${val !== 0 ? 'fixed' : ''} ${isSelected ? 'selected' : isPeer ? 'peer' : ''}`}
                style={{
                  fontSize: '0.98rem',
                  borderRight: (idx + 1) % 3 === 0 ? 'none' : undefined,
                  borderBottom: idx >= 6 ? 'none' : undefined,
                }}
              >
                {val !== 0 ? val : idx === 1 ? '7' : ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (skin.gameId === 'minesweeper') {
    return (
      <div className={`cyber-mine-shell mine-skin-${skin.effectType}`} style={{ ...frameStyle, display: 'grid', placeItems: 'center' }}>
        <SkinEffectCanvas effectType={skin.effectType} layer={3} opacity={0.4} />
        <div
          className="cyber-mine-grid"
          style={{
            width: 'max-content',
            aspectRatio: 'auto',
            gridTemplateColumns: 'repeat(5, 28px)',
            gridAutoRows: '24px',
            gap: 4,
          }}
        >
          {[1, 0, 2, 0, 1, 0, 3, 0, 2, 0, 1, 0, 1, 0, 2].map((cell, index) => (
            <div
              key={index}
              className={`mine-cell ${cell ? 'revealed' : 'covered'}`}
              style={{
                color: accent,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {cell || ''}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (skin.gameId === 'nonogram') {
    return (
      <div className={`nonogram-board-frame nonogram-skin-${skin.effectType}`} style={{ ...frameStyle, display: 'grid', placeItems: 'center' }}>
        <SkinEffectCanvas effectType={skin.effectType} layer={3} opacity={0.4} />
        <div
          className="nonogram-grid"
          style={{
            position: 'relative',
            zIndex: 2,
            width: 90,
            aspectRatio: '1 / 1',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
            '--pixel-color': accent,
          } as React.CSSProperties}
        >
          {NONOGRAM_PREVIEW.map((filled, index) => (
            <div
              key={index}
              className={`nonogram-cell ${filled ? 'filled' : ''}`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`typing-arena-box typing-skin-${skin.effectType}`}
      style={{ ...frameStyle, aspectRatio: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}
    >
      <SkinEffectCanvas effectType={skin.effectType} layer={2} opacity={0.28} />
      <div style={{ position: 'relative', zIndex: 1, display: 'grid', justifyItems: 'center', gap: 6, color: accent }}>
        <Crosshair size={24} />
        <span className="mono" style={{ fontSize: 10 }}>LASER</span>
      </div>
      <div style={{ position: 'relative', zIndex: 1, fontSize: 35, color: accent, textShadow: `0 0 16px ${accent}` }}>▲</div>
      <div style={{ position: 'relative', zIndex: 1, display: 'grid', justifyItems: 'center', gap: 6, color: '#f8fafc' }}>
        <span className="mono" style={{ fontSize: 12, color: accent }}>CYBER</span>
        <span className="mono" style={{ fontSize: 10, color: secondary }}>WORD TARGET</span>
      </div>
    </div>
  );
}

export function SkinsGalleryView({
  progress,
  onEquipSkin,
  onGoToAchievements,
}: SkinsGalleryViewProps) {
  const [gameFilter, setGameFilter] = useState<'all' | PlayableGameId>('all');
  const visibleSkins =
    gameFilter === 'all'
      ? GAME_SKINS
      : GAME_SKINS.filter((skin) => skin.gameId === gameFilter);

  return (
    <div>
      <div
        className="glass-card"
        style={{
          padding: '1.4rem 1.6rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Palette size={24} color="#c084fc" />
            Koleksi Skin Per Game
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Setiap skin memiliki animasi idle, efek interaksi visual, dan suara tematik. Skin Legendaris dan Mitos juga membawa ambience musik orisinal saat bermain. Skin hanya dapat dipasang pada game asalnya.
          </p>
        </div>

        <button className="btn-secondary" onClick={onGoToAchievements}>
          Lihat Cara Membuka Skin
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {(
          [
            { id: 'all', label: `Semua (${GAME_SKINS.length})` },
            { id: 'sudoku', label: GAME_LABELS.sudoku },
            { id: 'minesweeper', label: GAME_LABELS.minesweeper },
            { id: 'nonogram', label: GAME_LABELS.nonogram },
            { id: 'typing-shooter', label: GAME_LABELS['typing-shooter'] },
          ] as const
        ).map((game) => (
          <button
            key={game.id}
            className={gameFilter === game.id ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '0.46rem 0.85rem', fontSize: '0.82rem' }}
            onClick={() => setGameFilter(game.id)}
          >
            {game.label}
          </button>
        ))}
      </div>

      <div className="cards-grid">
        {visibleSkins.map((skin) => {
          const unlocked = progress.unlockedSkins.includes(skin.id);
          const equipped = progress.equippedSkinByGame[skin.gameId] === skin.id;
          const rarity = RARITY_META[skin.rarity];
          const reqAch = ACHIEVEMENTS.find((a) => a.id === skin.achievementId);

          return (
            <article
              key={skin.id}
              className="glass-card"
              style={{
                padding: '1.2rem',
                borderColor: equipped ? '#38bdf8' : unlocked ? rarity.borderGlow : undefined,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.9rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.7rem' }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: rarity.color,
                      background: rarity.badgeBg,
                      border: `1px solid ${rarity.borderGlow}`,
                      padding: '0.24rem 0.6rem',
                      borderRadius: 999,
                    }}
                  >
                    {rarity.label}
                  </span>

                  {equipped ? (
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Check size={14} /> Sedang Dipakai
                    </span>
                  ) : !unlocked ? (
                    <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Lock size={14} /> Terkunci
                    </span>
                  ) : null}
                </div>

                <SkinPreview skin={skin} />

                <h3 style={{ margin: '0 0 0.28rem', fontSize: '1.08rem', fontWeight: 800 }}>
                  {skin.name}
                </h3>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  {skin.gameId === 'sudoku' ? <Grid3X3 size={13} /> : null}
                  {skin.gameId === 'minesweeper' ? <Bomb size={13} /> : null}
                  {skin.gameId === 'nonogram' ? <Shapes size={13} /> : null}
                  {skin.gameId === 'typing-shooter' ? <Crosshair size={13} /> : null}
                  {GAME_LABELS[skin.gameId]}
                </div>
                <div
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: rarity.color,
                    marginBottom: '0.45rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Sparkles size={13} />
                  {skin.effectLabel}
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.5 }}>
                  {skin.description}
                </p>
              </div>

              <div>
                {!unlocked && reqAch && (
                  <div
                    style={{
                      fontSize: '0.76rem',
                      color: '#cbd5e1',
                      background: 'rgba(7, 11, 20, 0.72)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 10,
                      border: '1px solid rgba(148, 163, 184, 0.14)',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <strong>Syarat:</strong> {reqAch.title} — {reqAch.description}
                  </div>
                )}

                {unlocked ? (
                  <button
                    className={equipped ? 'btn-secondary' : 'btn-primary'}
                    style={{ width: '100%' }}
                    disabled={equipped}
                    onClick={() => onEquipSkin(skin.id)}
                  >
                    {equipped ? 'Skin Terpasang' : 'Pasang Skin Ini'}
                  </button>
                ) : (
                  <button className="btn-secondary" style={{ width: '100%' }} disabled>
                    <Lock size={14} />
                    Selesaikan Pencapaian untuk Membuka
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
