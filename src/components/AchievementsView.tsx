import { CheckCircle2, Lock, Palette, Sparkles, Trophy } from 'lucide-react';
import { useState } from 'react';
import { ACHIEVEMENTS } from '../systems/achievements';
import { GAME_LABELS, getSkinById, RARITY_META } from '../systems/skins';
import type { PlayableGameId, PlayerProgressState } from '../types/gameStation';

interface AchievementsViewProps {
  progress: PlayerProgressState;
  onEquipSkin: (skinId: string) => void;
  onPlayGame: (gameId: PlayableGameId) => void;
}

export function AchievementsView({
  progress,
  onEquipSkin,
  onPlayGame,
}: AchievementsViewProps) {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [gameFilter, setGameFilter] = useState<'all' | PlayableGameId>('all');

  const allAchievements = ACHIEVEMENTS.map((ach) => {
    const evalRes = ach.evaluate(progress.stats);
    const unlocked = progress.unlockedAchievements.includes(ach.id) || evalRes.unlocked;
    const rewardSkin = getSkinById(ach.skinRewardId);
    return {
      ach,
      current: unlocked ? evalRes.target : evalRes.current,
      target: evalRes.target,
      unlocked,
      rewardSkin,
    };
  });
  const enriched = allAchievements.filter(
    ({ ach }) => gameFilter === 'all' || ach.gameId === gameFilter
  );
  const selectedGame: PlayableGameId =
    gameFilter === 'all' ? 'sudoku' : gameFilter;

  const filtered = enriched.filter((item) => {
    if (filter === 'unlocked') return item.unlocked;
    if (filter === 'locked') return !item.unlocked;
    return true;
  });

  const unlockedCount = enriched.filter((i) => i.unlocked).length;
  const totalUnlockedCount = allAchievements.filter((i) => i.unlocked).length;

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
            <Trophy size={24} color="#fbbf24" />
            Pencapaian & Hadiah Skin
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Selesaikan tantangan di setiap game untuk membuka achievement dan skin khusus game tersebut.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span
            className="mono"
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: 12,
              background: 'rgba(251, 191, 36, 0.14)',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              color: '#fbbf24',
              fontWeight: 700,
              fontSize: '0.88rem',
            }}
          >
            {totalUnlockedCount} / {ACHIEVEMENTS.length} Terbuka
          </span>
          <button className="btn-primary" onClick={() => onPlayGame(selectedGame)}>
            Main {GAME_LABELS[selectedGame]}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
        {(
          [
            { id: 'all', label: 'Semua Game' },
            { id: 'sudoku', label: GAME_LABELS.sudoku },
            { id: 'minesweeper', label: GAME_LABELS.minesweeper },
            { id: 'nonogram', label: GAME_LABELS.nonogram },
            { id: 'typing-shooter', label: GAME_LABELS['typing-shooter'] },
          ] as const
        ).map((game) => (
          <button
            key={game.id}
            className={gameFilter === game.id ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '0.42rem 0.8rem', fontSize: '0.8rem' }}
            onClick={() => setGameFilter(game.id)}
          >
            {game.label}
          </button>
        ))}
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.1rem', flexWrap: 'wrap' }}>
        {(
          [
            { id: 'all', label: `Semua (${enriched.length})` },
            { id: 'unlocked', label: `Terbuka (${unlockedCount})` },
            { id: 'locked', label: `Terkunci (${enriched.length - unlockedCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            className={filter === tab.id ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '0.48rem 0.95rem', fontSize: '0.84rem' }}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="cards-grid">
        {filtered.map(({ ach, current, target, unlocked, rewardSkin }) => {
          const rarity = RARITY_META[ach.rarity];
          const pct = Math.round((current / target) * 100);
          const isEquipped =
            progress.equippedSkinByGame[rewardSkin.gameId] === rewardSkin.id;

          return (
            <article
              key={ach.id}
              className="glass-card"
              style={{
                padding: '1.2rem',
                borderColor: unlocked ? rarity.borderGlow : undefined,
                boxShadow: unlocked ? `0 8px 28px ${rarity.badgeBg}` : undefined,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.95rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: '0.65rem' }}>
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

                  {unlocked ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 700, color: '#4ade80' }}>
                      <CheckCircle2 size={15} />
                      Tercapai
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 600, color: '#64748b' }}>
                      <Lock size={14} />
                      Terkunci
                    </span>
                  )}
                </div>

                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.08rem', fontWeight: 800 }}>
                  {ach.title}
                </h3>
                <div style={{ fontSize: '0.72rem', color: rarity.color, fontWeight: 700, marginBottom: '0.35rem' }}>
                  {GAME_LABELS[ach.gameId]}
                </div>
                <p style={{ margin: '0 0 0.85rem', fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
                  {ach.description}
                </p>

                {/* Progress Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 5 }}>
                    <span style={{ color: '#94a3b8' }}>Progres</span>
                    <span className="mono" style={{ fontWeight: 700, color: unlocked ? '#4ade80' : '#e2e8f0' }}>
                      {current} / {target}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: unlocked
                          ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                          : `linear-gradient(90deg, ${rarity.color}, #6366f1)`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Reward Skin Box */}
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: 12,
                  background: 'rgba(7, 11, 20, 0.72)',
                  border: '1px solid rgba(148, 163, 184, 0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      flexShrink: 0,
                      background: `linear-gradient(135deg, ${rewardSkin.previewColors[0]}, ${rewardSkin.previewColors[1]})`,
                      border: `1.5px solid ${rewardSkin.previewColors[1]}`,
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Palette size={15} color="#fff" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Hadiah Skin</div>
                    <div
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {rewardSkin.name}
                    </div>
                  </div>
                </div>

                {unlocked ? (
                  <button
                    className={isEquipped ? 'btn-secondary' : 'btn-primary'}
                    style={{ padding: '0.42rem 0.75rem', fontSize: '0.76rem', flexShrink: 0 }}
                    disabled={isEquipped}
                    onClick={() => onEquipSkin(rewardSkin.id)}
                  >
                    <Sparkles size={13} />
                    {isEquipped ? 'Terpasang' : 'Pasang'}
                  </button>
                ) : (
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, flexShrink: 0 }}>
                    Hadiah Terkunci
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
