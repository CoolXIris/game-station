import {
  CheckCircle2,
  Crosshair,
  Flame,
  Gauge,
  Globe,
  Heart,
  Lock,
  Palette,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  calculateWpm,
  addTypingActiveTime,
  advanceUltimateWordProgress,
  createEnemyForWave,
  findTargetEnemyForChar,
  getEnemyFallSpeed,
  getWavePlan,
  getUltimateLevelForCombo,
  isTypingDifficultyUnlocked,
  synchronizeUltimateTarget,
  TYPING_WAVE_BREAK_MS,
  TYPING_DIFFICULTY_CONFIGS,
  ULTIMATE_SLOW_DURATION_MS,
  type TypingEnemy,
} from '../games/typing-shooter/engine';
import type { TypingOutcome } from '../systems/progressStorage';
import { getSkinById, RARITY_META } from '../systems/skins';
import { playGameSound } from '../systems/soundEffects';
import type {
  PlayerProgressState,
  SkinEffectType,
  TypingDifficulty,
  TypingLanguage,
} from '../types/gameStation';
import { TYPING_DIFFICULTY_ORDER } from '../types/gameStation';
import { SkinEffectCanvas } from './SkinEffectCanvas';
import { SkinAudioTrack } from './SkinAudioTrack';

interface TypingShooterViewProps {
  progress: PlayerProgressState;
  onRunFinished: (result: {
    difficulty: TypingDifficulty;
    won: boolean;
    score: number;
    wpm: number;
    wordsDestroyed: number;
  }) => TypingOutcome;
  onEquipSkin: (skinId: string) => void;
  onOpenSkins: () => void;
}

interface LaserBolt {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Star {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  seed: number;
}

const ARENA_W = 760;
const ARENA_H = 440;
const PLAYER_Y = ARENA_H - 44;

function getShipThemeColors(effectType: SkinEffectType): {
  primary: string;
  secondary: string;
  laser: string;
  sparkPalette: string[];
  warpStars: boolean;
} {
  switch (effectType) {
    case 'type-emerald-wing':
      return {
        primary: '#34d399',
        secondary: '#10b981',
        laser: '#6ee7b7',
        sparkPalette: ['#34d399', '#10b981', '#a7f3d0'],
        warpStars: false,
      };
    case 'type-solar-phoenix':
      return {
        primary: '#f97316',
        secondary: '#fbbf24',
        laser: '#fde047',
        sparkPalette: ['#f97316', '#fbbf24', '#ef4444'],
        warpStars: false,
      };
    case 'type-void-phantom':
      return {
        primary: '#c084fc',
        secondary: '#f43f5e',
        laser: '#38bdf8',
        sparkPalette: ['#c084fc', '#f43f5e', '#38bdf8', '#facc15'],
        warpStars: true,
      };
    default:
      return {
        primary: '#38bdf8',
        secondary: '#6366f1',
        laser: '#7dd3fc',
        sparkPalette: ['#38bdf8', '#818cf8', '#e0f2fe'],
        warpStars: false,
      };
  }
}

export function TypingShooterView({
  progress,
  onRunFinished,
  onEquipSkin,
  onOpenSkins,
}: TypingShooterViewProps) {
  const [difficulty, setDifficulty] = useState<TypingDifficulty>('kadet');
  const [language, setLanguage] = useState<TypingLanguage>('id');
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'won' | 'lost'>('idle');

  // HUD mirror state
  const [hud, setHud] = useState({
    wave: 1,
    score: 0,
    combo: 0,
    ultimateLevel: 0 as 0 | 1 | 2,
    hp: 3,
    wpm: 0,
    accuracy: 100,
    wordsDestroyed: 0,
    lockedWord: null as { word: string; typedIndex: number } | null,
  });
  const [runOutcome, setRunOutcome] = useState<TypingOutcome | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);

  const activeSkin = getSkinById(progress.equippedSkinByGame['typing-shooter']);
  const activeRarity = RARITY_META[activeSkin.rarity];

  // Mutable simulation state inside ref for smooth 60fps loop
  const simRef = useRef({
    enemies: [] as TypingEnemy[],
    lasers: [] as LaserBolt[],
    sparks: [] as Spark[],
    shockwaves: [] as Shockwave[],
    lightningArcs: [] as LightningArc[],
    stars: Array.from({ length: 70 }, (_, index) => ({
      x: (index * 137.5) % ARENA_W,
      y: (index * 73.9) % ARENA_H,
      speed: 20 + ((index * 17) % 65),
      size: 0.8 + ((index * 13) % 18) / 10,
      alpha: 0.3 + ((index * 7) % 65) / 100,
    })) as Star[],
    lockedId: null as number | null,
    nextEnemyId: 1,
    wave: 1,
    spawnedInWave: 0,
    spawnTimerMs: 0,
    waveBreakMs: 0,
    score: 0,
    combo: 0,
    hp: 3,
    correctChars: 0,
    totalKeystrokes: 0,
    wordsDestroyed: 0,
    typingElapsedMs: 0,
    ultimateLevelOneReady: false,
    ultimateLevelTwoReady: false,
    ultimateSlowMs: 0,
    ultimateSharedWord: null as string | null,
    shipAngle: -Math.PI / 2,
    muzzleFlash: 0,
    bannerText: '',
    bannerTimer: 0,
  });

  const finishRun = useCallback(
    (won: boolean) => {
      const s = simRef.current;
      const finalWpm = calculateWpm(s.correctChars, s.typingElapsedMs / 1000);
      setStatus(won ? 'won' : 'lost');
      const outcome = onRunFinished({
        difficulty,
        won,
        score: s.score,
        wpm: finalWpm,
        wordsDestroyed: s.wordsDestroyed,
      });
      playGameSound(won ? 'win' : 'lose', activeSkin.id);
      setRunOutcome(outcome);
    },
    [activeSkin.id, difficulty, onRunFinished]
  );

  const startGame = useCallback(
    (targetDiff?: TypingDifficulty) => {
      if (targetDiff) setDifficulty(targetDiff);
      setRunOutcome(null);
      playGameSound('start', activeSkin.id);

      simRef.current = {
        ...simRef.current,
        enemies: [],
        lasers: [],
        sparks: [],
        shockwaves: [],
        lightningArcs: [],
        lockedId: null,
        nextEnemyId: 1,
        wave: 1,
        spawnedInWave: 0,
        spawnTimerMs: 1200,
        waveBreakMs: 0,
        score: 0,
        combo: 0,
        hp: 3,
        correctChars: 0,
        totalKeystrokes: 0,
        wordsDestroyed: 0,
        typingElapsedMs: 0,
        ultimateLevelOneReady: false,
        ultimateLevelTwoReady: false,
        ultimateSlowMs: 0,
        ultimateSharedWord: null,
        shipAngle: -Math.PI / 2,
        muzzleFlash: 0,
        bannerText: 'GELOMBANG 1',
        bannerTimer: 1.5,
      };
      setHud({
        wave: 1,
        score: 0,
        combo: 0,
        ultimateLevel: 0,
        hp: 3,
        wpm: 0,
        accuracy: 100,
        wordsDestroyed: 0,
        lockedWord: null,
      });
      setStatus('playing');
    },
    [activeSkin.id]
  );

  const processTypedChar = useCallback(
    (rawChar: string) => {
      if (status !== 'playing') return;
      const char = rawChar.toLowerCase();
      if (!/^[a-z]$/.test(char)) return;

      const s = simRef.current;
      s.totalKeystrokes++;

      const target = findTargetEnemyForChar(s.enemies, s.lockedId, char);
      if (!target) {
        s.combo = 0;
        return;
      }

      s.lockedId = target.id;
      target.typedIndex++;
      playGameSound('shoot', activeSkin.id);
      target.hitFlash = 0.25;
      s.correctChars++;
      s.combo++;
      const earnedUltimateLevel = getUltimateLevelForCombo(s.combo);
      if (earnedUltimateLevel >= 2) s.ultimateLevelTwoReady = true;
      else if (earnedUltimateLevel >= 1) s.ultimateLevelOneReady = true;
      if (s.ultimateSharedWord) {
        advanceUltimateWordProgress(s.enemies, target.id, target.typedIndex);
      }
      s.muzzleFlash = 0.14;

      const theme = getShipThemeColors(activeSkin.effectType);
      const playerX = ARENA_W / 2;
      s.shipAngle = Math.atan2(target.y - PLAYER_Y, target.x - playerX);

      // Push laser bolt visual
      s.lasers.push({
        x1: playerX,
        y1: PLAYER_Y - 14,
        x2: target.x,
        y2: target.y,
        life: 0,
        maxLife: 0.14,
        color: theme.laser,
      });

      // Small hit sparks
      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 80;
        s.sparks.push({
          x: target.x,
          y: target.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 1.8,
          life: 0,
          maxLife: 0.25,
          color: theme.laser,
        });
      }

      // Check word destroyed!
      if (target.typedIndex >= target.word.length) {
        playGameSound('destroy', activeSkin.id);
        const multiplier = 1 + Math.min(4, Math.floor(s.combo / 10) * 0.5);
        const destroyedEnemies = s.ultimateSharedWord ? [...s.enemies] : [target];
        const destroyedIds = new Set(destroyedEnemies.map((enemy) => enemy.id));
        s.score += destroyedEnemies.reduce(
          (points, enemy) => points + Math.round(enemy.word.length * 15 * multiplier),
          0
        );
        s.wordsDestroyed += destroyedEnemies.length;
        s.lockedId = null;

        for (const enemy of destroyedEnemies) {
          const burstCount = enemy.shipClass === 'dreadnought' ? 32 : 18;
          for (let i = 0; i < burstCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 50 + Math.random() * 170;
            s.sparks.push({
              x: enemy.x,
              y: enemy.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              radius: 2 + Math.random() * 3,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.25,
              color: theme.sparkPalette[i % theme.sparkPalette.length],
            });
          }
          if (s.ultimateSharedWord) {
            s.lightningArcs.push({
              x1: ARENA_W / 2,
              y1: PLAYER_Y - 14,
              x2: enemy.x,
              y2: enemy.y,
              life: 0,
              maxLife: 0.42,
              seed: enemy.id * 17,
            });
          }
        }

        s.enemies = s.enemies.filter((enemy) => !destroyedIds.has(enemy.id));
        s.ultimateSharedWord = null;
      }
    },
    [status, activeSkin.effectType, activeSkin.id]
  );

  const activateUltimate = useCallback(() => {
    const s = simRef.current;
    const useLevelTwo = s.ultimateLevelTwoReady && s.enemies.length > 0;
    const useLevelOne = !useLevelTwo && s.ultimateLevelOneReady;
    if (!useLevelTwo && !useLevelOne) return false;

    if (useLevelTwo) {
      const target = synchronizeUltimateTarget(s.enemies, s.lockedId);
      if (!target) return false;
      s.ultimateSharedWord = target.word;
      s.lockedId = target.id;
      s.ultimateLevelTwoReady = false;
      s.ultimateLevelOneReady = false;
    } else {
      s.ultimateLevelOneReady = false;
    }

    s.ultimateSlowMs = ULTIMATE_SLOW_DURATION_MS;
    s.shockwaves.push({
      x: ARENA_W / 2,
      y: PLAYER_Y,
      radius: 0,
      life: 0,
      maxLife: 0.85,
    });
    playGameSound('unit', activeSkin.id);
    setHud((current) => ({
      ...current,
      ultimateLevel: s.ultimateLevelTwoReady ? 2 : s.ultimateLevelOneReady ? 1 : 0,
    }));
    return true;
  }, [activeSkin.id]);

  // Global keyboard handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        if (activateUltimate()) return;
        simRef.current.lockedId = null;
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        simRef.current.lockedId = null;
        return;
      }

      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        if (e.target === mobileInputRef.current) return;
        e.preventDefault();
        processTypedChar(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, processTypedChar, activateUltimate]);

  // 60fps simulation & render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = simRef.current;
      const theme = getShipThemeColors(activeSkin.effectType);
      const cfg = TYPING_DIFFICULTY_CONFIGS[difficulty];

      // Update stars regardless of idle/playing for lively arena
      for (const star of s.stars) {
        star.y += star.speed * dt * (theme.warpStars ? 2.4 : 1);
        if (star.y > ARENA_H) {
          star.y = -4;
          star.x = Math.random() * ARENA_W;
        }
      }

      if (status === 'playing') {
        if (s.muzzleFlash > 0) s.muzzleFlash -= dt;
        if (s.bannerTimer > 0) s.bannerTimer -= dt;
        if (s.ultimateSlowMs > 0) {
          s.ultimateSlowMs = Math.max(0, s.ultimateSlowMs - dt * 1000);
        }

        const plan = getWavePlan(difficulty, s.wave);
        if (s.waveBreakMs > 0) {
          s.waveBreakMs = Math.max(0, s.waveBreakMs - dt * 1000);
        } else {
          s.spawnTimerMs += dt * 1000;
        }

        if (
          s.waveBreakMs <= 0 &&
          s.spawnedInWave < plan.totalEnemies &&
          s.spawnTimerMs >= plan.spawnIntervalMs
        ) {
          s.spawnTimerMs = 0;
          const isFinalBoss =
            difficulty === 'ace' &&
            s.wave === cfg.targetWaves &&
            s.spawnedInWave === plan.totalEnemies - 1;
          const enemy = createEnemyForWave(
            s.nextEnemyId++,
            s.wave,
            difficulty,
            language,
            ARENA_W,
            s.enemies,
            isFinalBoss
          );
          if (s.ultimateSharedWord) {
            enemy.word = s.ultimateSharedWord;
            enemy.typedIndex =
              s.enemies.find((activeEnemy) => activeEnemy.id === s.lockedId)?.typedIndex ?? 0;
          }
          s.enemies.push(enemy);
          s.spawnedInWave++;
        }

        s.typingElapsedMs = addTypingActiveTime(
          s.typingElapsedMs,
          dt * 1000,
          s.enemies.length > 0
        );

        // Move enemies & check bottom defense breach
        let breached = false;
        for (let i = s.enemies.length - 1; i >= 0; i--) {
          const e = s.enemies[i];
          e.y += getEnemyFallSpeed(e, s.ultimateSlowMs > 0) * dt;
          e.x += e.vx * dt;
          if (e.x < 70 || e.x > ARENA_W - 70) e.vx *= -1;
          if (e.hitFlash > 0) e.hitFlash -= dt;

          if (e.y >= PLAYER_Y - 18) {
            playGameSound('damage', activeSkin.id);
            breached = true;
            s.hp--;
            s.combo = 0;
            if (s.lockedId === e.id) s.lockedId = null;
            for (let k = 0; k < 20; k++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 40 + Math.random() * 140;
              s.sparks.push({
                x: e.x,
                y: PLAYER_Y - 18,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                radius: 2.5,
                life: 0,
                maxLife: 0.45,
                color: '#fb7185',
              });
            }
            s.enemies.splice(i, 1);
          }
        }

        if (breached && s.hp <= 0) {
          setHud({
            wave: s.wave,
            score: s.score,
            combo: 0,
            ultimateLevel: s.ultimateLevelTwoReady ? 2 : s.ultimateLevelOneReady ? 1 : 0,
            hp: 0,
            wpm: calculateWpm(s.correctChars, s.typingElapsedMs / 1000),
            accuracy:
              s.totalKeystrokes > 0
                ? Math.round((s.correctChars / s.totalKeystrokes) * 100)
                : 100,
            wordsDestroyed: s.wordsDestroyed,
            lockedWord: null,
          });
          finishRun(false);
        } else if (s.spawnedInWave >= plan.totalEnemies && s.enemies.length === 0) {
          if (s.wave >= cfg.targetWaves) {
            setHud({
              wave: s.wave,
              score: s.score,
              combo: s.combo,
              ultimateLevel: s.ultimateLevelTwoReady ? 2 : s.ultimateLevelOneReady ? 1 : 0,
              hp: s.hp,
              wpm: calculateWpm(s.correctChars, s.typingElapsedMs / 1000),
              accuracy:
                s.totalKeystrokes > 0
                  ? Math.round((s.correctChars / s.totalKeystrokes) * 100)
                  : 100,
              wordsDestroyed: s.wordsDestroyed,
              lockedWord: null,
            });
            finishRun(true);
          } else {
            s.wave++;
            s.spawnedInWave = 0;
            s.spawnTimerMs = getWavePlan(difficulty, s.wave).spawnIntervalMs;
            s.waveBreakMs = TYPING_WAVE_BREAK_MS;
            s.bannerText = `GELOMBANG ${s.wave}`;
            s.bannerTimer = TYPING_WAVE_BREAK_MS / 1000;
          }
        }

        for (let i = s.shockwaves.length - 1; i >= 0; i--) {
          const shockwave = s.shockwaves[i];
          shockwave.life += dt;
          shockwave.radius =
            Math.hypot(ARENA_W, ARENA_H) *
            (1 - (1 - shockwave.life / shockwave.maxLife) ** 3);
          if (shockwave.life >= shockwave.maxLife) s.shockwaves.splice(i, 1);
        }
        for (let i = s.lightningArcs.length - 1; i >= 0; i--) {
          s.lightningArcs[i].life += dt;
          if (s.lightningArcs[i].life >= s.lightningArcs[i].maxLife) {
            s.lightningArcs.splice(i, 1);
          }
        }

        // Update lasers & sparks
        for (let i = s.lasers.length - 1; i >= 0; i--) {
          s.lasers[i].life += dt;
          if (s.lasers[i].life >= s.lasers[i].maxLife) s.lasers.splice(i, 1);
        }
        for (let i = s.sparks.length - 1; i >= 0; i--) {
          const sp = s.sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life += dt;
          if (sp.life >= sp.maxLife) s.sparks.splice(i, 1);
        }

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.1) {
          hudSyncAccum = 0;
          const lockedEnemy =
            s.lockedId !== null ? s.enemies.find((e) => e.id === s.lockedId) : undefined;
          setHud({
            wave: s.wave,
            score: s.score,
            combo: s.combo,
            ultimateLevel: s.ultimateLevelTwoReady ? 2 : s.ultimateLevelOneReady ? 1 : 0,
            hp: s.hp,
            wpm: calculateWpm(s.correctChars, s.typingElapsedMs / 1000),
            accuracy:
              s.totalKeystrokes > 0
                ? Math.round((s.correctChars / s.totalKeystrokes) * 100)
                : 100,
            wordsDestroyed: s.wordsDestroyed,
            lockedWord: lockedEnemy
              ? { word: lockedEnemy.word, typedIndex: lockedEnemy.typedIndex }
              : null,
          });
        }
      }

      // ========================
      // RENDER ARENA
      // ========================
      ctx.clearRect(0, 0, ARENA_W, ARENA_H);

      // Background gradient
      const bgGrad = ctx.createRadialGradient(
        ARENA_W / 2,
        ARENA_H * 0.35,
        30,
        ARENA_W / 2,
        ARENA_H / 2,
        ARENA_W * 0.75
      );
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#040711');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);

      // Stars
      for (const star of s.stars) {
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle =
          activeSkin.effectType === 'type-interceptor'
            ? '#e2e8f0'
            : theme.primary;
        if (theme.warpStars) {
          ctx.fillRect(star.x, star.y, star.size, star.size * 5);
        } else {
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Defense line
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(0, PLAYER_Y - 14);
      ctx.lineTo(ARENA_W, PLAYER_Y - 14);
      ctx.stroke();
      ctx.setLineDash([]);

      for (const shockwave of s.shockwaves) {
        const progress = shockwave.life / shockwave.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - progress;
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 5 * (1 - progress) + 1;
        ctx.shadowBlur = 22;
        ctx.shadowColor = '#22d3ee';
        ctx.beginPath();
        ctx.arc(shockwave.x, shockwave.y, shockwave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Laser bolts
      for (const l of s.lasers) {
        const alpha = 1 - l.life / l.maxLife;
        ctx.save();
        ctx.strokeStyle = l.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.5 + activeRarity.rank * 0.35;
        ctx.shadowBlur = 10 + activeRarity.rank * 2;
        ctx.shadowColor = l.color;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Sparks
      for (const sp of s.sparks) {
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Enemies & Word Labels
      for (const e of s.enemies) {
        const isLocked = s.lockedId === e.id;
        const radius = e.shipClass === 'dreadnought' ? 20 : e.shipClass === 'cruiser' ? 14 : 10;
        const shipColor =
          e.hitFlash > 0
            ? '#ffffff'
            : e.shipClass === 'dreadnought'
              ? '#f43f5e'
              : e.shipClass === 'cruiser'
                ? '#f59e0b'
                : '#38bdf8';

        // Enemy ship diamond/hexagon
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.fillStyle = shipColor;
        ctx.shadowBlur = isLocked ? 16 : 8;
        ctx.shadowColor = shipColor;
        ctx.beginPath();
        ctx.moveTo(0, radius);
        ctx.lineTo(radius * 0.95, -radius * 0.45);
        ctx.lineTo(0, -radius * 0.9);
        ctx.lineTo(-radius * 0.95, -radius * 0.45);
        ctx.closePath();
        ctx.fill();

        if (isLocked) {
          ctx.strokeStyle = theme.primary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius + 7, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Word pill below enemy
        ctx.font = '700 14px "JetBrains Mono", monospace';
        const fullWidth = ctx.measureText(e.word).width;
        const padX = 10;
        const boxW = fullWidth + padX * 2;
        const boxH = 24;
        const boxX = Math.max(8, Math.min(ARENA_W - boxW - 8, e.x - boxW / 2));
        const boxY = e.y + radius + 8;

        ctx.fillStyle = isLocked ? 'rgba(15, 23, 42, 0.96)' : 'rgba(7, 11, 20, 0.85)';
        ctx.strokeStyle = isLocked ? theme.primary : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = isLocked ? 1.8 : 1;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 7);
        ctx.fill();
        ctx.stroke();

        const typedPart = e.word.slice(0, e.typedIndex);
        const remainPart = e.word.slice(e.typedIndex);
        const textX = boxX + padX;
        const textY = boxY + 17;

        if (typedPart) {
          ctx.fillStyle = theme.primary;
          ctx.fillText(typedPart, textX, textY);
        }
        const typedW = ctx.measureText(typedPart).width;
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(remainPart, textX + typedW, textY);
      }

      for (const arc of s.lightningArcs) {
        const alpha = 1 - arc.life / arc.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#67e8f9';
        for (const [color, width] of [
          ['#22d3ee', 4],
          ['#f0fdff', 1.6],
        ] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(arc.x1, arc.y1);
          for (let segment = 1; segment <= 7; segment++) {
            const progress = segment / 7;
            const flicker = Math.sin(now * 0.08 + arc.seed + segment * 8.7) * 11;
            ctx.lineTo(
              arc.x1 + (arc.x2 - arc.x1) * progress + (segment === 7 ? 0 : flicker),
              arc.y1 + (arc.y2 - arc.y1) * progress + (segment === 7 ? 0 : flicker * 0.65)
            );
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Player Starfighter Ship
      ctx.save();
      ctx.translate(ARENA_W / 2, PLAYER_Y);
      ctx.rotate(s.shipAngle + Math.PI / 2);

      // Quantum orbital ring for Phantom Kuantum skin
      if (activeSkin.effectType === 'type-void-phantom') {
        for (let ring = 0; ring < 3; ring++) {
          ctx.strokeStyle = `hsla(${(now * 0.12 + ring * 115) % 360}, 90%, 65%, ${0.5 - ring * 0.1})`;
          ctx.lineWidth = 1.5 + ring * 0.4;
          ctx.beginPath();
          ctx.ellipse(0, 2, 22 + ring * 5, 9 + ring * 3, now * 0.0007 * (ring % 2 ? -1 : 1), 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (activeSkin.effectType === 'type-emerald-wing') {
        ctx.fillStyle = theme.secondary;
        ctx.beginPath();
        ctx.moveTo(-7, 2);
        ctx.lineTo(-29, 15);
        ctx.lineTo(-17, -2);
        ctx.closePath();
        ctx.moveTo(7, 2);
        ctx.lineTo(29, 15);
        ctx.lineTo(17, -2);
        ctx.closePath();
        ctx.fill();
      } else if (activeSkin.effectType === 'type-solar-phoenix') {
        const flameLength = 12 + Math.sin(now * 0.025) * 5;
        const flameGradient = ctx.createLinearGradient(0, 10, 0, 10 + flameLength);
        flameGradient.addColorStop(0, '#fde047');
        flameGradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = flameGradient;
        ctx.beginPath();
        ctx.moveTo(-5, 9);
        ctx.lineTo(0, 10 + flameLength);
        ctx.lineTo(5, 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = theme.secondary;
        ctx.beginPath();
        ctx.moveTo(-7, 2);
        ctx.lineTo(-26, 14);
        ctx.lineTo(-16, -3);
        ctx.closePath();
        ctx.moveTo(7, 2);
        ctx.lineTo(26, 14);
        ctx.lineTo(16, -3);
        ctx.closePath();
        ctx.fill();
      }

      ctx.shadowBlur = 18;
      ctx.shadowColor = theme.primary;
      ctx.fillStyle = theme.primary;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(18, 14);
      ctx.lineTo(6, 8);
      ctx.lineTo(0, 14);
      ctx.lineTo(-6, 8);
      ctx.lineTo(-18, 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.secondary;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(7, 6);
      ctx.lineTo(-7, 6);
      ctx.closePath();
      ctx.fill();

      if (s.muzzleFlash > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -24, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Wave banner text
      if (s.bannerTimer > 0 && s.bannerText) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.bannerTimer);
        ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = theme.primary;
        ctx.textAlign = 'center';
        ctx.shadowBlur = 18;
        ctx.shadowColor = theme.primary;
        ctx.fillText(s.bannerText, ARENA_W / 2, ARENA_H * 0.45);
        ctx.restore();
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [
    status,
    difficulty,
    language,
    activeSkin.effectType,
    activeSkin.id,
    activeRarity.rank,
    finishRun,
  ]);

  return (
    <div>
      <SkinAudioTrack skinId={activeSkin.id} active={status === 'playing'} />
      {/* Difficulty Tier Bar */}
      <div
        className="difficulty-bar typing-difficulty-bar"
        style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
        role="group"
        aria-label="Pilih Tingkat Kesulitan TypeBlaster"
      >
        {TYPING_DIFFICULTY_ORDER.map((diff) => {
          const cfg = TYPING_DIFFICULTY_CONFIGS[diff];
          const unlocked = isTypingDifficultyUnlocked(diff, progress.stats);
          const wins = progress.stats.typingWinsByDifficulty[diff];
          const active = difficulty === diff;

          return (
            <button
              key={diff}
              className={`diff-pill ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''}`}
              style={{ '--diff-accent': cfg.accentColor } as React.CSSProperties}
              disabled={!unlocked || status === 'playing'}
              onClick={() => {
                setDifficulty(diff);
                setStatus('idle');
              }}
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
                  ? `${cfg.targetWaves} Gelombang • ${wins}× menang`
                  : `Butuh 1× ${TYPING_DIFFICULTY_CONFIGS[cfg.requiredPrevious!].label}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Arena + Side Panel */}
      <div className="typing-layout">
        <div className="glass-card typing-game-panel">
          {/* Top HUD */}
          <div className="hud-row">
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div className="hud-stat">
                <Zap size={15} color="#38bdf8" />
                <span>
                  Gelombang: <strong className="mono">{hud.wave}/{TYPING_DIFFICULTY_CONFIGS[difficulty].targetWaves}</strong>
                </span>
              </div>
              <div className="hud-stat">
                <Trophy size={15} color="#fbbf24" />
                <span>
                  Skor: <strong className="mono">{hud.score}</strong>
                </span>
              </div>
              <div
                className={`hud-stat typing-combo-stat ${
                  hud.ultimateLevel === 2
                    ? 'typing-ultimate-ready typing-ultimate-overdrive'
                    : hud.ultimateLevel === 1
                      ? 'typing-ultimate-ready'
                      : ''
                }`}
              >
                <Flame size={15} color={hud.ultimateLevel > 0 ? '#fbbf24' : '#f97316'} />
                <span>
                  Kombo: <strong className="mono typing-combo-value">{hud.combo}×</strong>
                </span>
              </div>
              <div className="hud-stat">
                <Heart size={15} color="#fb7185" fill={hud.hp > 0 ? '#fb7185' : 'none'} />
                <span className="mono">{hud.hp}/3</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.45rem' }}>
              {status === 'playing' ? (
                <button
                  className="btn-secondary"
                  style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={() => setStatus('paused')}
                >
                  <Pause size={14} />
                  Jeda
                </button>
              ) : status === 'paused' ? (
                <button
                  className="btn-primary"
                  style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={() => setStatus('playing')}
                >
                  <Play size={14} />
                  Lanjut
                </button>
              ) : null}
              <button
                className="btn-secondary"
                style={{ padding: '0.42rem 0.75rem', fontSize: '0.8rem' }}
                onClick={() => startGame()}
              >
                <RotateCcw size={14} />
                Mulai Ulang
              </button>
            </div>
          </div>

          {/* Canvas Container */}
          <div
            className={`typing-arena-box typing-skin-${activeSkin.effectType}`}
            onClick={() => mobileInputRef.current?.focus()}
          >
            <SkinEffectCanvas effectType={activeSkin.effectType} layer={2} opacity={0.32} />
            <canvas
              ref={canvasRef}
              width={ARENA_W}
              height={ARENA_H}
              className="typing-arena-canvas"
            />

            {/* Invisible mobile keyboard capture input */}
            <input
              ref={mobileInputRef}
              type="text"
              aria-label="Input ketik TypeBlaster"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => {
                const val = e.target.value;
                if (val) processTypedChar(val[val.length - 1]);
                e.currentTarget.value = '';
              }}
              style={{
                position: 'absolute',
                opacity: 0,
                pointerEvents: 'none',
                width: 1,
                height: 1,
              }}
            />

            {status === 'idle' && (
              <div className="typing-overlay">
                <Crosshair size={42} color={activeRarity.color} />
                <h2 style={{ margin: '0.4rem 0 0.25rem', fontSize: '1.5rem', fontWeight: 800 }}>
                  TypeBlaster Cyber — {TYPING_DIFFICULTY_CONFIGS[difficulty].label}
                </h2>
                <p style={{ margin: '0 0 1rem', color: '#cbd5e1', maxWidth: 420, fontSize: '0.9rem' }}>
                  Ketik kata yang muncul di bawah pesawat musuh untuk menembakkan laser. Gunakan bahasa{' '}
                  <strong>
                    {language === 'id'
                      ? 'Indonesia'
                      : language === 'en'
                        ? 'Inggris'
                        : 'Campuran (ID + EN)'}
                  </strong>
                  !
                </p>
                <button className="btn-primary" onClick={() => startGame()}>
                  <Play size={16} />
                  Luncurkan Misi Sekarang
                </button>
              </div>
            )}

            {status === 'paused' && (
              <div className="typing-overlay">
                <Pause size={40} color="#38bdf8" />
                <h3 style={{ margin: '0.4rem 0 0.8rem', fontSize: '1.3rem', fontWeight: 800 }}>
                  Misi Dijeda
                </h3>
                <button className="btn-primary" onClick={() => setStatus('playing')}>
                  <Play size={16} />
                  Lanjutkan Pertempuran
                </button>
              </div>
            )}
          </div>

          {/* Mobile / Touch Cockpit Bar */}
          {status === 'playing' && (
            <div className="typing-mobile-cockpit">
              <button
                type="button"
                className="typing-kbd-trigger"
                onClick={() => mobileInputRef.current?.focus()}
              >
                <Crosshair size={15} color={activeRarity.color} />
                <span className="mono" style={{ fontSize: '0.84rem' }}>
                  {hud.lockedWord ? (
                    <>
                      <span style={{ color: activeRarity.color }}>
                        {hud.lockedWord.word.slice(0, hud.lockedWord.typedIndex)}
                      </span>
                      <span>{hud.lockedWord.word.slice(hud.lockedWord.typedIndex)}</span>
                    </>
                  ) : (
                    'Ketuk di sini untuk mengetik'
                  )}
                </span>
              </button>

              {hud.ultimateLevel > 0 ? (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '0.52rem 0.85rem', fontSize: '0.78rem', flexShrink: 0 }}
                  onClick={() => {
                    activateUltimate();
                    mobileInputRef.current?.focus();
                  }}
                >
                  <Zap size={14} />
                  Ultimate
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '0.52rem 0.78rem', fontSize: '0.76rem', flexShrink: 0 }}
                  disabled={!hud.lockedWord}
                  onClick={() => {
                    simRef.current.lockedId = null;
                    setHud((prev) => ({ ...prev, lockedWord: null }));
                    mobileInputRef.current?.focus();
                  }}
                >
                  Ganti Target
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Controls & Ship Skin Panel */}
        <aside className="glass-card typing-side-panel">
          {/* Language Selector */}
          <div className="typing-language-selector">
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe size={14} color="#38bdf8" />
              Bahasa Kata Musuh
            </div>
            <div className="typing-language-options" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.45rem' }}>
              {(
                [
                  { id: 'id', label: 'Bahasa Indonesia' },
                  { id: 'en', label: 'Bahasa Inggris' },
                  { id: 'mix', label: 'Campuran (ID + EN)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  className={`${language === opt.id ? 'btn-primary' : 'btn-secondary'} typing-language-option`}
                  style={{ justifyContent: 'flex-start', padding: '0.52rem 0.8rem', fontSize: '0.84rem' }}
                  disabled={status === 'playing'}
                  onClick={() => setLanguage(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Metrics */}
          <div className="typing-metrics" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
            <div style={{ padding: '0.68rem', borderRadius: 12, background: 'rgba(7, 11, 20, 0.72)' }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Gauge size={13} color="#38bdf8" /> Kecepatan
              </div>
              <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: '#38bdf8' }}>
                {hud.wpm} WPM
              </div>
            </div>
            <div style={{ padding: '0.68rem', borderRadius: 12, background: 'rgba(7, 11, 20, 0.72)' }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Akurasi</div>
              <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: '#34d399' }}>
                {hud.accuracy}%
              </div>
            </div>
            <div style={{ padding: '0.68rem', borderRadius: 12, background: 'rgba(7, 11, 20, 0.72)' }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Rekor Skor</div>
              <div className="mono" style={{ fontSize: '1.02rem', fontWeight: 700, color: '#fbbf24' }}>
                {progress.stats.typingBestScore}
              </div>
            </div>
            <div style={{ padding: '0.68rem', borderRadius: 12, background: 'rgba(7, 11, 20, 0.72)' }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Rekor WPM</div>
              <div className="mono" style={{ fontSize: '1.02rem', fontWeight: 700, color: '#c084fc' }}>
                {progress.stats.typingBestWpm}
              </div>
            </div>
          </div>

          {/* Equipped Ship Skin Card */}
          <div
            className="typing-skin-panel"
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
                Skin Pesawat & Laser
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
              Ganti Skin TypeBlaster
            </button>
          </div>

          <div className="typing-tip" style={{ fontSize: '0.76rem', color: '#94a3b8', lineHeight: 1.5 }}>
            <strong>Tip:</strong> Tekan <kbd>Esc</kbd> atau <kbd>Tab</kbd> untuk melepas target kunci jika ada musuh lain yang lebih dekat.
          </div>
        </aside>
      </div>

      {/* Victory / Defeat Modal */}
      {(status === 'won' || status === 'lost') && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div style={{ textAlign: 'center', marginBottom: '1.1rem' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  margin: '0 auto 0.7rem',
                  borderRadius: '50%',
                  background: status === 'won' ? 'rgba(56, 189, 248, 0.16)' : 'rgba(244, 63, 94, 0.16)',
                  border: `1px solid ${status === 'won' ? 'rgba(56, 189, 248, 0.45)' : 'rgba(251, 113, 133, 0.45)'}`,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {status === 'won' ? (
                  <Trophy size={26} color="#38bdf8" />
                ) : (
                  <ShieldAlert size={26} color="#fb7185" />
                )}
              </div>
              <h2 style={{ margin: '0 0 0.3rem', fontSize: '1.4rem', fontWeight: 800 }}>
                {status === 'won'
                  ? `Misi ${TYPING_DIFFICULTY_CONFIGS[difficulty].label} Berhasil!`
                  : 'Perisai Pertahanan Jebol!'}
              </h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
                {hud.wordsDestroyed} kata dihancurkan • Kecepatan {hud.wpm} WPM • Akurasi {hud.accuracy}%
              </p>
            </div>

            {runOutcome?.newlyUnlockedDifficulty && (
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
                  🔓 Tingkat Baru Terbuka: {TYPING_DIFFICULTY_CONFIGS[runOutcome.newlyUnlockedDifficulty].label}!
                </div>
              </div>
            )}

            {runOutcome && runOutcome.newlyUnlockedAchievements.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.45rem' }}>
                  ✨ Achievement & Skin TypeBlaster Baru Terbuka!
                </div>
                {runOutcome.newlyUnlockedAchievements.map((ach) => {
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
              {runOutcome?.newlyUnlockedDifficulty && (
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => startGame(runOutcome.newlyUnlockedDifficulty!)}
                >
                  Main {TYPING_DIFFICULTY_CONFIGS[runOutcome.newlyUnlockedDifficulty].label}
                </button>
              )}
              <button
                className={runOutcome?.newlyUnlockedDifficulty ? 'btn-secondary' : 'btn-primary'}
                style={{ flex: 1 }}
                onClick={() => startGame()}
              >
                Main Lagi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
