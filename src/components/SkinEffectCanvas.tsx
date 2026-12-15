import { useEffect, useRef } from 'react';
import type { SkinEffectType } from '../types/gameStation';

interface SkinEffectCanvasProps {
  effectType: SkinEffectType;
  burstTick?: number;
  layer?: number;
  opacity?: number;
}

type ParticleShape = 'dot' | 'star' | 'leaf' | 'bubble' | 'ember' | 'pixel' | 'diamond' | 'spark';
type ParticleMotion = 'float' | 'rise' | 'fall' | 'orbit';

interface ParticlePreset {
  count: number;
  hue: number;
  hueRange: number;
  shape: ParticleShape;
  motion: ParticleMotion;
  speed: number;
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
  angle: number;
  angularVel: number;
  orbitRadius: number;
}

const PARTICLE_PRESETS: Record<SkinEffectType, ParticlePreset> = {
  minimal: { count: 12, hue: 215, hueRange: 20, shape: 'dot', motion: 'float', speed: 0.12 },
  'paper-warmth': { count: 16, hue: 35, hueRange: 16, shape: 'dot', motion: 'fall', speed: 0.16 },
  'emerald-breeze': { count: 24, hue: 145, hueRange: 24, shape: 'leaf', motion: 'float', speed: 0.3 },
  'sunset-aura': { count: 28, hue: 335, hueRange: 30, shape: 'dot', motion: 'rise', speed: 0.26 },
  'cyber-neon': { count: 34, hue: 185, hueRange: 70, shape: 'pixel', motion: 'fall', speed: 0.52 },
  'abyssal-tide': { count: 36, hue: 190, hueRange: 22, shape: 'bubble', motion: 'rise', speed: 0.42 },
  'royal-gilded': { count: 38, hue: 45, hueRange: 12, shape: 'diamond', motion: 'float', speed: 0.18 },
  'aurora-prism': { count: 46, hue: 170, hueRange: 95, shape: 'spark', motion: 'float', speed: 0.2 },
  'obsidian-ember': { count: 42, hue: 18, hueRange: 28, shape: 'ember', motion: 'rise', speed: 0.62 },
  'nebula-cosmos': { count: 54, hue: 270, hueRange: 85, shape: 'star', motion: 'float', speed: 0.15 },
  'quantum-holo': { count: 66, hue: 0, hueRange: 360, shape: 'diamond', motion: 'orbit', speed: 0.18 },
  'mine-radar': { count: 24, hue: 165, hueRange: 35, shape: 'spark', motion: 'orbit', speed: 0.15 },
  'matrix-circuit': { count: 34, hue: 125, hueRange: 18, shape: 'pixel', motion: 'fall', speed: 0.58 },
  'mine-gold-bunker': { count: 38, hue: 42, hueRange: 14, shape: 'diamond', motion: 'fall', speed: 0.24 },
  'plasma-core': { count: 52, hue: 205, hueRange: 95, shape: 'spark', motion: 'orbit', speed: 0.35 },
  'nono-studio': { count: 14, hue: 325, hueRange: 24, shape: 'pixel', motion: 'float', speed: 0.1 },
  'nono-blueprint': { count: 26, hue: 195, hueRange: 24, shape: 'pixel', motion: 'float', speed: 0.18 },
  'retro-pixel': { count: 40, hue: 305, hueRange: 70, shape: 'pixel', motion: 'fall', speed: 0.34 },
  'nono-holo-prism': { count: 54, hue: 175, hueRange: 120, shape: 'diamond', motion: 'orbit', speed: 0.24 },
  'type-interceptor': { count: 24, hue: 200, hueRange: 25, shape: 'star', motion: 'fall', speed: 0.3 },
  'type-emerald-wing': { count: 32, hue: 150, hueRange: 25, shape: 'leaf', motion: 'float', speed: 0.34 },
  'type-solar-phoenix': { count: 48, hue: 24, hueRange: 35, shape: 'ember', motion: 'rise', speed: 0.7 },
  'type-void-phantom': { count: 64, hue: 270, hueRange: 100, shape: 'star', motion: 'orbit', speed: 0.5 },
};

function drawStar(ctx: CanvasRenderingContext2D, radius: number): void {
  ctx.beginPath();
  for (let point = 0; point < 8; point++) {
    const angle = (Math.PI * point) / 4;
    const pointRadius = point % 2 === 0 ? radius : radius * 0.24;
    const x = Math.cos(angle) * pointRadius;
    const y = Math.sin(angle) * pointRadius;
    if (point === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  effectType: SkinEffectType,
  width: number,
  height: number,
  frame: number
): void {
  if (effectType === 'nebula-cosmos' || effectType === 'type-void-phantom') {
    const x = width * (0.25 + 0.08 * Math.sin(frame * 0.006));
    const y = height * (0.32 + 0.08 * Math.cos(frame * 0.004));
    const cloud = ctx.createRadialGradient(x, y, 2, x, y, Math.max(width, height) * 0.72);
    cloud.addColorStop(0, `hsla(${275 + 12 * Math.sin(frame * 0.003)}, 88%, 58%, 0.24)`);
    cloud.addColorStop(0.42, 'rgba(77, 52, 169, 0.12)');
    cloud.addColorStop(1, 'rgba(7, 8, 24, 0)');
    ctx.fillStyle = cloud;
    ctx.fillRect(0, 0, width, height);
  }

  if (effectType === 'aurora-prism') {
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      const offset = frame * 0.008 + ribbon * 1.8;
      ctx.beginPath();
      ctx.moveTo(-width * 0.1, height * (0.38 + ribbon * 0.16));
      ctx.bezierCurveTo(
        width * 0.28,
        height * (0.1 + Math.sin(offset) * 0.24),
        width * 0.64,
        height * (0.78 + Math.cos(offset) * 0.18),
        width * 1.1,
        height * (0.32 + ribbon * 0.17)
      );
      ctx.strokeStyle = `hsla(${165 + ribbon * 72}, 94%, 68%, 0.1)`;
      ctx.lineWidth = Math.max(12, height * 0.075);
      ctx.shadowBlur = 22;
      ctx.shadowColor = `hsla(${165 + ribbon * 72}, 94%, 68%, 0.32)`;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  if (effectType === 'mine-radar') {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.max(width, height) * 0.65;
    ctx.save();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.13)';
    ctx.lineWidth = 1;
    for (const ring of [0.24, 0.48, 0.72]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * ring, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.rotate(frame * 0.008);
    const sweep = ctx.createLinearGradient(cx, cy, cx + radius, cy);
    sweep.addColorStop(0, 'rgba(52, 211, 153, 0.2)');
    sweep.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = sweep;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, -0.28, 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (effectType === 'matrix-circuit' || effectType === 'nono-blueprint') {
    const hue = effectType === 'matrix-circuit' ? 125 : 195;
    const step = effectType === 'matrix-circuit' ? 26 : 32;
    ctx.strokeStyle = `hsla(${hue}, 90%, 65%, 0.08)`;
    ctx.lineWidth = 1;
    const scanY = (frame * (effectType === 'matrix-circuit' ? 0.55 : 0.2)) % height;
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(width, scanY);
    ctx.stroke();
    for (let x = step; x < width; x += step * 2) {
      const y = ((x * 1.7 + frame * 0.24) % height);
      ctx.fillStyle = `hsla(${hue}, 90%, 68%, 0.12)`;
      ctx.fillRect(x, y, 2, effectType === 'matrix-circuit' ? 12 : 5);
    }
  }

  if (effectType === 'type-void-phantom') {
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.13)';
    ctx.lineWidth = 1;
    for (let ray = 0; ray < 9; ray++) {
      const angle = (Math.PI * 2 * ray) / 9 + frame * 0.0015;
      const inner = 0.05 + ((frame * 0.0007 + ray * 0.13) % 0.42);
      ctx.beginPath();
      ctx.moveTo(width * (0.5 + Math.cos(angle) * inner), height * (0.5 + Math.sin(angle) * inner));
      ctx.lineTo(width * (0.5 + Math.cos(angle) * 0.85), height * (0.5 + Math.sin(angle) * 0.85));
      ctx.stroke();
    }
  }

  if (effectType === 'obsidian-ember' || effectType === 'type-solar-phoenix') {
    const glow = ctx.createRadialGradient(width * 0.5, height, 0, width * 0.5, height, height * 0.9);
    glow.addColorStop(0, 'rgba(249, 115, 22, 0.16)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }
}

export function SkinEffectCanvas({
  effectType,
  burstTick = 0,
  layer = 1,
  opacity = 1,
}: SkinEffectCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstParticlesRef = useRef<Particle[]>([]);
  const lastBurstRef = useRef(burstTick);

  useEffect(() => {
    if (burstTick === lastBurstRef.current) return;
    lastBurstRef.current = burstTick;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const preset = PARTICLE_PRESETS[effectType];
    const count =
      effectType === 'quantum-holo' || effectType === 'nono-holo-prism'
        ? 52
        : effectType === 'nebula-cosmos' || effectType === 'type-void-phantom'
          ? 42
          : 28;
    for (let i = 0; i < count; i++) {
      const theta = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.1 + Math.random() * (effectType === 'quantum-holo' ? 4.2 : 2.8);
      burstParticlesRef.current.push({
        x: width * 0.5 + (Math.random() - 0.5) * width * 0.4,
        y: height * 0.5 + (Math.random() - 0.5) * height * 0.4,
        vx: Math.cos(theta) * speed,
        vy: Math.sin(theta) * speed,
        radius: 1.8 + Math.random() * 3.2,
        alpha: 0.95,
        hue: preset.hue + (Math.random() - 0.5) * preset.hueRange,
        life: 0,
        maxLife: 38 + Math.random() * 28,
        angle: theta,
        angularVel: 0,
        orbitRadius: 0,
      });
    }
  }, [burstTick, effectType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const preset = PARTICLE_PRESETS[effectType];
    let frame = 0;
    let animationId = 0;
    let visible = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const bounds = parent.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(bounds.width * scale));
      canvas.height = Math.max(1, Math.round(bounds.height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
      if (reducedMotion) draw();
    };

    const createParticle = (initial = false): Particle => {
      const width = canvas.clientWidth || 400;
      const height = canvas.clientHeight || 400;
      const orbitRadius = 24 + Math.random() * Math.min(width, height) * 0.46;
      let x = Math.random() * width;
      let y = initial ? Math.random() * height : height + 8;
      let vx = (Math.random() - 0.5) * preset.speed;
      let vy = (Math.random() - 0.5) * preset.speed;
      let angle = Math.random() * Math.PI * 2;

      if (preset.motion === 'rise') {
        y = initial ? Math.random() * height : height + 8;
        vx = (Math.random() - 0.5) * preset.speed * 0.55;
        vy = -(0.3 + Math.random() * preset.speed);
      } else if (preset.motion === 'fall') {
        y = initial ? Math.random() * height : -8;
        vx = (Math.random() - 0.5) * preset.speed * 0.45;
        vy = 0.16 + Math.random() * preset.speed;
      } else if (preset.motion === 'orbit') {
        x = width / 2 + Math.cos(angle) * orbitRadius;
        y = height / 2 + Math.sin(angle) * orbitRadius;
        vx = 0;
        vy = 0;
      }

      return {
        x,
        y,
        vx,
        vy,
        radius:
          (preset.shape === 'star' ? 1.8 : preset.shape === 'diamond' ? 1.4 : 1) +
          Math.random() * (preset.shape === 'star' ? 3.2 : preset.shape === 'diamond' ? 2.4 : 1.8),
        alpha:
          preset.shape === 'star' || preset.shape === 'diamond'
            ? 0.48 + Math.random() * 0.48
            : 0.22 + Math.random() * 0.58,
        hue: (preset.hue + (Math.random() - 0.5) * preset.hueRange + 360) % 360,
        life: initial ? Math.random() * 100 : 0,
        maxLife: 110 + Math.random() * 130,
        angle,
        angularVel: (0.001 + Math.random() * preset.speed * 0.012) * (Math.random() > 0.5 ? 1 : -1),
        orbitRadius,
      };
    };

    const particles = Array.from({ length: preset.count }, () => createParticle(true));

    const drawParticle = (particle: Particle, alpha: number) => {
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.angle + particle.life * 0.012);
      context.globalAlpha = alpha;
      context.fillStyle = `hsl(${particle.hue}, 92%, 70%)`;
      context.strokeStyle = `hsla(${particle.hue}, 96%, 76%, ${alpha})`;
      context.shadowBlur = preset.shape === 'star' || preset.shape === 'ember' ? 12 : 7;
      context.shadowColor = `hsla(${particle.hue}, 100%, 68%, 0.72)`;
      const radius = particle.radius;

      if (preset.shape === 'bubble') {
        context.beginPath();
        context.arc(0, 0, radius + 1, 0, Math.PI * 2);
        context.stroke();
        context.globalAlpha = alpha * 0.42;
        context.beginPath();
        context.arc(-radius * 0.35, -radius * 0.35, Math.max(0.7, radius * 0.2), 0, Math.PI * 2);
        context.fill();
      } else if (preset.shape === 'pixel') {
        context.fillRect(-radius, -radius, radius * 2, radius * 2);
      } else if (preset.shape === 'diamond') {
        context.beginPath();
        context.moveTo(0, -radius * 1.5);
        context.lineTo(radius, 0);
        context.lineTo(0, radius * 1.5);
        context.lineTo(-radius, 0);
        context.closePath();
        context.fill();
      } else if (preset.shape === 'star') {
        drawStar(context, radius * 1.7);
        if (particle.radius > 2.4) {
          context.globalAlpha = alpha * 0.55;
          context.fillRect(-radius * 2.8, -0.45, radius * 5.6, 0.9);
          context.fillRect(-0.45, -radius * 2.8, 0.9, radius * 5.6);
        }
      } else if (preset.shape === 'leaf') {
        context.beginPath();
        context.ellipse(0, 0, radius * 0.72, radius * 1.65, 0, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = alpha * 0.65;
        context.beginPath();
        context.moveTo(0, -radius * 1.3);
        context.lineTo(0, radius * 1.3);
        context.stroke();
      } else if (preset.shape === 'spark') {
        context.lineWidth = Math.max(0.8, radius * 0.38);
        context.beginPath();
        context.moveTo(-radius * 1.8, 0);
        context.lineTo(radius * 1.8, 0);
        context.moveTo(0, -radius * 1.8);
        context.lineTo(0, radius * 1.8);
        context.stroke();
      } else if (preset.shape === 'ember') {
        context.beginPath();
        context.ellipse(0, 0, radius * 0.6, radius * 1.6, 0, 0, Math.PI * 2);
        context.fill();
      } else {
        context.beginPath();
        context.arc(0, 0, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    };

    const draw = () => {
      frame++;
      const width = canvas.clientWidth || 400;
      const height = canvas.clientHeight || 400;
      context.clearRect(0, 0, width, height);
      drawBackdrop(context, effectType, width, height, frame);

      if (effectType === 'quantum-holo' || effectType === 'nono-holo-prism' || effectType === 'plasma-core') {
        context.save();
        for (let ring = 0; ring < 3; ring++) {
          context.beginPath();
          context.ellipse(
            width / 2,
            height / 2,
            Math.min(width, height) * (0.28 + ring * 0.1),
            Math.min(width, height) * (0.12 + ring * 0.08),
            frame * (ring % 2 === 0 ? 0.002 : -0.003),
            frame * 0.009,
            frame * 0.009 + Math.PI * (1.25 + ring * 0.12)
          );
          context.strokeStyle = `hsla(${(frame * 0.75 + ring * 100) % 360}, 96%, 70%, ${0.14 - ring * 0.025})`;
          context.lineWidth = ring === 0 ? 1.8 : 1;
          context.stroke();
        }
        context.restore();
      }

      for (let index = 0; index < particles.length; index++) {
        const particle = particles[index];
        particle.life++;
        if (particle.life > particle.maxLife) {
          particles[index] = createParticle(false);
          continue;
        }
        if (preset.motion === 'orbit') {
          particle.angle += particle.angularVel;
          particle.x = width / 2 + Math.cos(particle.angle) * particle.orbitRadius;
          particle.y = height / 2 + Math.sin(particle.angle) * particle.orbitRadius * 0.72;
        } else {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
          if (particle.y < -14 || particle.y > height + 14) {
            particles[index] = createParticle(false);
            continue;
          }
        }

        const fade = Math.min(1, particle.life / 16, (particle.maxLife - particle.life) / 18);
        const twinkle =
          preset.shape === 'star' || preset.shape === 'diamond'
            ? 0.38 + 0.62 * Math.abs(Math.sin(particle.life * 0.055))
            : 1;
        drawParticle(particle, particle.alpha * Math.max(0, fade) * twinkle);
      }

      const bursts = burstParticlesRef.current;
      for (let index = bursts.length - 1; index >= 0; index--) {
        const particle = bursts[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.96;
        particle.vy *= 0.96;
        particle.life++;
        const fade = 1 - particle.life / particle.maxLife;
        if (fade <= 0) {
          bursts.splice(index, 1);
          continue;
        }
        drawParticle(particle, fade);
      }
    };

    const animate = () => {
      animationId = 0;
      draw();
      if (!reducedMotion && visible) animationId = window.requestAnimationFrame(animate);
    };
    const schedule = () => {
      if (reducedMotion) draw();
      else if (!animationId) animationId = window.requestAnimationFrame(animate);
    };
    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    resize();

    const intersectionObserver =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) schedule();
            else if (animationId) {
              window.cancelAnimationFrame(animationId);
              animationId = 0;
            }
          }, { rootMargin: '80px' });
    intersectionObserver?.observe(canvas);
    if (!intersectionObserver) schedule();

    return () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
    };
  }, [effectType]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: layer,
        opacity,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
}
