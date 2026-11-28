import React, { useEffect, useRef } from 'react';
import { ImpactTier } from '../state/learningProgress';

export interface ImpactSignal {
  id: number;
  tier: ImpactTier;
  label: string | null;
}

interface ImpactFxOverlayProps {
  signal: ImpactSignal | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'diamond' | 'shard';
}

export const ImpactFxOverlay: React.FC<ImpactFxOverlayProps> = ({ signal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ringRef = useRef<{ radius: number; maxRadius: number; alpha: number; color: string } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!signal || signal.tier === 'none') {
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;

    const palette =
      signal.tier === 'milestone'
        ? ['#B45309', '#D97706', '#1E3A8A', '#141413']
        : signal.tier === 'breakthrough'
          ? ['#9A3412', '#D97706', '#1E3A8A']
          : ['#1E3A8A', '#3B82F6', '#D97706'];

    const count =
      signal.tier === 'milestone' ? 28 : signal.tier === 'breakthrough' ? 22 : 16;

    const spawned: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 150 + Math.random() * (signal.tier === 'milestone' ? 240 : 190);
      spawned.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.24,
        color: palette[i % palette.length],
        shape: i % 2 === 0 ? 'diamond' : 'shard',
      });
    }

    particlesRef.current = spawned;
    ringRef.current = {
      radius: 26,
      maxRadius: Math.min(rect.width, rect.height) * 0.42,
      alpha: 0.72,
      color: signal.tier === 'breakthrough' ? '#9A3412' : '#1E3A8A',
    };

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    let prevTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0.001, Math.min((now - prevTime) / 1000, 0.05));
      prevTime = now;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Shockwave ring
      if (ringRef.current && ringRef.current.alpha > 0.01) {
        const ring = ringRef.current;
        ring.radius = Math.max(1, ring.radius + (ring.maxRadius - ring.radius) * Math.min(1, dt * 11));
        ring.alpha *= Math.pow(0.06, dt);

        if (ring.radius > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
          ctx.strokeStyle = ring.color;
          ctx.globalAlpha = ring.alpha;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        p.vy += 380 * dt; // subtle gravity
        p.vx *= Math.pow(0.18, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        const progress = p.life / p.maxLife;
        const alpha = 1 - progress * progress;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.65, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.9, -p.size * 0.25, p.size * 1.8, p.size * 0.5);
        }
        ctx.restore();

        alive.push(p);
      }

      particlesRef.current = alive;
      if (alive.length > 0 || (ringRef.current && ringRef.current.alpha > 0.02)) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [signal]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[120] overflow-hidden"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      {signal && signal.tier !== 'none' && signal.label && (
        <div
          key={signal.id}
          data-testid="impact-callout"
          className="absolute left-1/2 top-7 -translate-x-1/2 px-3.5 py-1 rounded-md border border-[#141413]/15 bg-[#FFFFFF]/95 shadow-sm text-xs font-semibold tracking-wide text-[#1E3A8A] animate-duel-deal"
        >
          {signal.label}
        </div>
      )}
    </div>
  );
};
