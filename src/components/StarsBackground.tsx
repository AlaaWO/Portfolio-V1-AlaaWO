import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  depth: number; // 1 = far, 2 = mid, 3 = near
  twinkleOffset: number;
  twinkleSpeed: number;
  baseAlpha: number;
}

export interface StarsBackgroundProps {
  className?: string;
  starColor?: string;
  factor?: number;
  speed?: number;
}

const FRAME_INTERVAL_MS = 1000 / 30; // Smooth 30fps for slow ambient drift

function buildStarSprite(color: string): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = 16;
  sprite.height = 16;
  const sCtx = sprite.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(8, 8, 1, 8, 8, 7.5);
    grad.addColorStop(0, color);
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    sCtx.fillStyle = grad;
    sCtx.beginPath();
    sCtx.arc(8, 8, 7.5, 0, Math.PI * 2);
    sCtx.fill();
  }
  return sprite;
}

/**
 * Animated multi-layer parallax starfield inspired by animate-ui's StarsBackground.
 * Three depth planes drift gently upward with subtle pointer parallax and twinkle.
 * Pauses its animation loop completely when scrolled out of view.
 */
export function StarsBackground({
  className = '',
  starColor = '#ffffff',
  factor = 28,
  speed = 1,
}: StarsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const starSprite = buildStarSprite(starColor);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let visible = false;
    let lastRender = 0;

    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };
    let stars: Star[] = [];

    const seedStars = () => {
      const area = Math.max(1, width * height);
      const scale = Math.min(1.2, Math.max(0.55, area / (1440 * 900)));
      const layers: Array<{ count: number; size: number; speed: number; depth: number; alpha: number }> = [
        { count: Math.round(160 * scale), size: 0.9, speed: 5 * speed, depth: 0.35, alpha: 0.55 },
        { count: Math.round(80 * scale), size: 1.45, speed: 11 * speed, depth: 0.7, alpha: 0.78 },
        { count: Math.round(35 * scale), size: 2.1, speed: 19 * speed, depth: 1.15, alpha: 0.95 },
      ];

      stars = [];
      for (const layer of layers) {
        for (let i = 0; i < layer.count; i++) {
          stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: layer.size * (0.75 + Math.random() * 0.5),
            speed: layer.speed * (0.8 + Math.random() * 0.4),
            depth: layer.depth,
            twinkleOffset: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.8 + Math.random() * 2.0,
            baseAlpha: layer.alpha * (0.65 + Math.random() * 0.35),
          });
        }
      }
    };

    const paintFrame = (now: number, dt: number) => {
      pointer.cx += (pointer.tx - pointer.cx) * 0.08;
      pointer.cy += (pointer.ty - pointer.cy) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const timeSec = now * 0.001;
      ctx.fillStyle = starColor;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reducedMotion && dt > 0) {
          s.y -= s.speed * dt;
          if (s.y < -12) {
            s.y = height + 12;
            s.x = Math.random() * width;
          }
        }

        let sx = s.x + pointer.cx * s.depth;
        let sy = s.y + pointer.cy * s.depth;

        if (sx < -20) sx += width + 40;
        else if (sx > width + 20) sx -= width + 40;
        if (sy < -20) sy += height + 40;
        else if (sy > height + 20) sy -= height + 40;

        const twinkle = reducedMotion
          ? 1
          : 0.72 + 0.28 * Math.sin(timeSec * s.twinkleSpeed + s.twinkleOffset);
        ctx.globalAlpha = s.baseAlpha * twinkle;

        if (s.size <= 1.25) {
          const d = s.size * 1.7;
          ctx.fillRect(sx - d * 0.5, sy - d * 0.5, d, d);
        } else {
          const d = s.size * 2.4;
          ctx.drawImage(starSprite, sx - d * 0.5, sy - d * 0.5, d, d);
        }
      }
      ctx.globalAlpha = 1;
    };

    const draw = (now: number) => {
      rafId = 0;
      if (!visible || document.hidden) return;

      if (lastRender === 0 || now - lastRender >= FRAME_INTERVAL_MS) {
        const dt = lastRender ? Math.min(0.1, (now - lastRender) / 1000) : 0;
        lastRender = now;
        paintFrame(now, dt);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const wake = () => {
      if (!visible || document.hidden) return;
      if (reducedMotion) {
        paintFrame(performance.now(), 0);
        return;
      }
      if (!rafId) {
        lastRender = 0;
        rafId = requestAnimationFrame(draw);
      }
    };

    let resizeRafId = 0;

    const resize = () => {
      resizeRafId = 0;
      const parent = canvas.parentElement;
      if (!parent) return;
      const nextW = parent.clientWidth;
      const nextH = parent.clientHeight;
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(2, Math.round(width * dpr));
      canvas.height = Math.max(2, Math.round(height * dpr));
      seedStars();
      paintFrame(performance.now(), 0);
    };

    const scheduleResize = () => {
      if (!resizeRafId) {
        resizeRafId = requestAnimationFrame(resize);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointer.tx = -nx * factor;
      pointer.ty = -ny * factor;
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        wake();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          wake();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    resize();
    const ro = new ResizeObserver(scheduleResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      observer.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [starColor, factor, speed]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(ellipse 90% 65% at 50% 100%, var(--color-bg-cosmos-glow) 0%, var(--color-bg-space) 62%, #050408 100%)',
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default StarsBackground;
