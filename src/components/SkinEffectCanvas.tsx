import { useEffect, useRef } from 'react';
import type { SkinEffectType } from '../types/gameStation';

interface SkinEffectCanvasProps {
  effectType: SkinEffectType;
  burstTick?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: number;
  life: number;
  maxLife: number;
  angle?: number;
  angularVel?: number;
}

const CANVAS_EFFECTS = new Set<SkinEffectType>([
  'abyssal-tide',
  'royal-gilded',
  'aurora-prism',
  'obsidian-ember',
  'nebula-cosmos',
  'quantum-holo',
  'plasma-core',
]);

export function SkinEffectCanvas({ effectType, burstTick = 0 }: SkinEffectCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstParticlesRef = useRef<Particle[]>([]);
  const lastBurstRef = useRef(burstTick);

  useEffect(() => {
    if (burstTick === lastBurstRef.current) return;
    lastBurstRef.current = burstTick;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = canvas.width;
    const h = canvas.height;
    const count = effectType === 'quantum-holo' ? 34 : 20;
    for (let i = 0; i < count; i++) {
      const theta = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.1 + Math.random() * 2.8;
      burstParticlesRef.current.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.4,
        y: h * 0.5 + (Math.random() - 0.5) * h * 0.4,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed,
        radius: 1.8 + Math.random() * 2.5,
        alpha: 0.95,
        hue:
          effectType === 'obsidian-ember'
            ? 24 + Math.random() * 25
            : effectType === 'royal-gilded'
              ? 46
              : Math.random() * 360,
        life: 0,
        maxLife: 38 + Math.random() * 24,
      });
    }
  }, [burstTick, effectType]);

  useEffect(() => {
    if (!CANVAS_EFFECTS.has(effectType)) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const particleCount =
      effectType === 'quantum-holo'
        ? 46
        : effectType === 'nebula-cosmos'
          ? 52
          : effectType === 'obsidian-ember'
            ? 38
            : 26;

    const createParticle = (initial = false): Particle => {
      const w = canvas.width || 400;
      const h = canvas.height || 400;

      if (effectType === 'obsidian-ember') {
        return {
          x: Math.random() * w,
          y: initial ? Math.random() * h : h + 6,
          vx: (Math.random() - 0.5) * 0.65,
          vy: -(0.7 + Math.random() * 1.4),
          radius: 1.2 + Math.random() * 2.4,
          alpha: 0.5 + Math.random() * 0.5,
          hue: 12 + Math.random() * 32,
          life: 0,
          maxLife: 120 + Math.random() * 80,
        };
      }

      if (effectType === 'abyssal-tide') {
        return {
          x: Math.random() * w,
          y: initial ? Math.random() * h : h + 8,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -(0.3 + Math.random() * 0.7),
          radius: 1.8 + Math.random() * 3.5,
          alpha: 0.25 + Math.random() * 0.45,
          hue: 185 + Math.random() * 20,
          life: 0,
          maxLife: 200,
        };
      }

      if (effectType === 'royal-gilded') {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: 1.1 + Math.random() * 1.9,
          alpha: 0.2 + Math.random() * 0.6,
          hue: 45,
          life: Math.random() * 100,
          maxLife: 160,
        };
      }

      if (effectType === 'nebula-cosmos') {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          radius: 0.8 + Math.random() * 2.1,
          alpha: 0.3 + Math.random() * 0.7,
          hue: Math.random() > 0.45 ? 275 : 200,
          life: Math.random() * 120,
          maxLife: 140,
        };
      }

      if (effectType === 'aurora-prism') {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 0.25 + Math.random() * 0.45,
          vy: Math.sin(Math.random() * 6) * 0.25,
          radius: 1.4 + Math.random() * 2.2,
          alpha: 0.25 + Math.random() * 0.45,
          hue: 165 + Math.random() * 120,
          life: Math.random() * 100,
          maxLife: 150,
        };
      }

      // quantum-holo
      const angle = Math.random() * Math.PI * 2;
      return {
        x: w * 0.5,
        y: h * 0.5,
        vx: Math.random() * (Math.min(w, h) * 0.46) + 28,
        vy: 0,
        radius: 1.4 + Math.random() * 2.4,
        alpha: 0.45 + Math.random() * 0.5,
        hue: Math.random() * 360,
        life: 0,
        maxLife: 180,
        angle,
        angularVel: (0.004 + Math.random() * 0.01) * (Math.random() > 0.5 ? 1 : -1),
      };
    };

    const particles = Array.from({ length: particleCount }, () => createParticle(true));
    let frame = 0;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (effectType === 'quantum-holo') {
        // Subtle rotating holographic orbital rings
        const cx = w / 2;
        const cy = h / 2;
        const maxR = Math.min(w, h) * 0.47;
        ctx.save();
        ctx.strokeStyle = `hsla(${(frame * 0.8) % 360}, 90%, 65%, 0.16)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR, frame * 0.01, frame * 0.01 + Math.PI * 1.4);
        ctx.stroke();

        ctx.strokeStyle = `hsla(${(frame * 0.8 + 160) % 360}, 90%, 65%, 0.14)`;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.72, -frame * 0.014, -frame * 0.014 + Math.PI * 1.2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life++;

        if (effectType === 'quantum-holo' && p.angle !== undefined && p.angularVel !== undefined) {
          p.angle += p.angularVel;
          const orbitRadius = p.vx;
          p.x = w / 2 + Math.cos(p.angle) * orbitRadius;
          p.y = h / 2 + Math.sin(p.angle) * orbitRadius;
          p.hue = (p.hue + 0.8) % 360;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          if (p.y < -10 || p.y > h + 12) {
            particles[i] = createParticle(false);
            continue;
          }
        }

        const twinkle =
          effectType === 'nebula-cosmos' || effectType === 'royal-gilded'
            ? 0.45 + 0.55 * Math.sin((p.life / p.maxLife) * Math.PI * 2)
            : 1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 92%, 68%, ${p.alpha * twinkle})`;
        ctx.shadowBlur = effectType === 'obsidian-ember' || effectType === 'quantum-holo' ? 10 : 6;
        ctx.shadowColor = `hsla(${p.hue}, 95%, 65%, 0.8)`;
        ctx.fill();
      }

      // Draw transient burst sparks
      const bursts = burstParticlesRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy *= 0.96;
        b.life++;
        const fade = 1 - b.life / b.maxLife;
        if (fade <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${b.hue}, 95%, 70%, ${fade})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `hsla(${b.hue}, 95%, 70%, 0.9)`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [effectType]);

  if (!CANVAS_EFFECTS.has(effectType)) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}
