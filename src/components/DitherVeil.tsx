import { useEffect, useRef } from 'react';

export interface DitherVeilProps {
  imageSrc?: string;
  pixelSize?: number;
  revealRadius?: number;
  linger?: number;
  fit?: 'contain' | 'cover';
  className?: string;
}

// 4x4 Bayer ordered dithering threshold matrix normalized to [0, 1)
const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

const MAX_CANVAS_DIM = 1024;

function drawColorfulFallback(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#050408';
  ctx.fillRect(0, 0, w, h);
  const r = Math.min(w, h) * 0.42;
  const g = ctx.createRadialGradient(w * 0.46, h * 0.46, r * 0.1, w * 0.5, h * 0.5, r);
  g.addColorStop(0, '#f3f1f8');
  g.addColorStop(0.45, '#5b84c4');
  g.addColorStop(0.72, '#c86a3b');
  g.addColorStop(1, '#1d1c26');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  fit: 'contain' | 'cover'
) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);

  if (fit === 'contain') {
    const pad = 0.92;
    const availW = w * pad;
    const availH = h * pad;
    let dw = availW;
    let dh = availH;
    if (imgRatio > availW / availH) {
      dh = availW / imgRatio;
    } else {
      dw = availH * imgRatio;
    }
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, dx, dy, dw, dh);
    return;
  }

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

/**
 * Interactive Dither Veil effect inspired by reactbits.dev/animations/dither-veil.
 * Renders a crisp ordered-dithered veil over the mineral moon photograph; moving the
 * cursor burns smoothly through the dither matrix to reveal the full-color moon beneath,
 * which knits back cell-by-cell as the trail lingers and fades.
 */
export function DitherVeil({
  imageSrc,
  pixelSize = 5,
  revealRadius = 300,
  linger = 1.945,
  fit = 'contain',
  className = '',
}: DitherVeilProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const safePixelSize = Math.max(4, Math.round(pixelSize));

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let trail = new Float32Array(0);
    const colorCanvas = document.createElement('canvas');
    const sampleCanvas = document.createElement('canvas');
    const ditherCanvas = document.createElement('canvas');
    let loadedImg: HTMLImageElement | null = null;
    let rafId = 0;
    let resizeRafId = 0;
    let visible = true;

    const pointer = { x: -9999, y: -9999, active: false };
    const bursts: Array<{ x: number; y: number; r: number; maxR: number; strength: number }> = [];

    const buildBuffers = () => {
      if (w < 2 || h < 2) return;
      colorCanvas.width = w;
      colorCanvas.height = h;
      ditherCanvas.width = w;
      ditherCanvas.height = h;

      const cCtx = colorCanvas.getContext('2d');
      const dCtx = ditherCanvas.getContext('2d');
      if (!cCtx || !dCtx) return;

      if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
        drawFittedImage(cCtx, loadedImg, w, h, fit);
      } else {
        drawColorfulFallback(cCtx, w, h);
      }

      // Sample down into a compact grid (cols x rows) so getImageData uses minimal memory
      cols = Math.max(1, Math.ceil(w / safePixelSize));
      rows = Math.max(1, Math.ceil(h / safePixelSize));
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
      const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      if (!sCtx) return;
      sCtx.drawImage(colorCanvas, 0, 0, cols, rows);

      const src = sCtx.getImageData(0, 0, cols, rows).data;

      dCtx.fillStyle = '#050408';
      dCtx.fillRect(0, 0, w, h);

      if (trail.length !== cols * rows) {
        trail = new Float32Array(cols * rows);
      }

      // Crisp retro Bayer 4x4 dither veil: subtle cool-silver & faint chromatic shimmer
      // so parting the veil dramatically reveals the rich mineral moon colors beneath.
      for (let gy = 0; gy < rows; gy++) {
        const by = gy & 3;
        for (let gx = 0; gx < cols; gx++) {
          const idx = (gy * cols + gx) * 4;
          const sr = src[idx];
          const sg = src[idx + 1];
          const sb = src[idx + 2];
          const luma = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;
          if (luma < 0.05) continue;

          const bayer = BAYER_4X4[(by << 2) | (gx & 3)];
          const thresholded = luma * 1.12 > bayer + 0.08;
          if (!thresholded) continue;

          // Blend 72% crisp lunar silver-indigo ink with 28% subtle chromatic hint
          const inkR = Math.round(218 * 0.72 + sr * 0.28);
          const inkG = Math.round(214 * 0.72 + sg * 0.28);
          const inkB = Math.round(234 * 0.72 + sb * 0.28);

          dCtx.fillStyle = `rgb(${inkR},${inkG},${inkB})`;
          dCtx.fillRect(
            gx * safePixelSize,
            gy * safePixelSize,
            safePixelSize - 1,
            safePixelSize - 1
          );
        }
      }

      ctx.drawImage(ditherCanvas, 0, 0);
    };

    const resize = () => {
      resizeRafId = 0;
      const cw = Math.max(2, Math.round(container.clientWidth));
      const ch = Math.max(2, Math.round(container.clientHeight));
      // Cap internal backing store while preserving container aspect ratio
      const scale = Math.min(1, MAX_CANVAS_DIM / Math.max(cw, ch));
      const nextW = Math.max(2, Math.round(cw * scale));
      const nextH = Math.max(2, Math.round(ch * scale));
      if (nextW === w && nextH === h) return;

      w = nextW;
      h = nextH;
      canvas.width = w;
      canvas.height = h;
      buildBuffers();
    };

    const scheduleResize = () => {
      if (!resizeRafId) {
        resizeRafId = requestAnimationFrame(resize);
      }
    };

    if (imageSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImg = img;
        buildBuffers();
      };
      img.onerror = () => {
        loadedImg = null;
        buildBuffers();
      };
      img.src = imageSrc;
    }

    const injectHeat = (cx: number, cy: number, radiusPx: number, power = 1) => {
      const cellR = Math.ceil(radiusPx / safePixelSize);
      const gx0 = Math.floor(cx / safePixelSize);
      const gy0 = Math.floor(cy / safePixelSize);
      const r2 = radiusPx * radiusPx;

      for (let dy = -cellR; dy <= cellR; dy++) {
        const gy = gy0 + dy;
        if (gy < 0 || gy >= rows) continue;
        const py = (gy + 0.5) * safePixelSize - cy;
        const py2 = py * py;
        for (let dx = -cellR; dx <= cellR; dx++) {
          const gx = gx0 + dx;
          if (gx < 0 || gx >= cols) continue;
          const px = (gx + 0.5) * safePixelSize - cx;
          const dist2 = px * px + py2;
          if (dist2 < r2) {
            const t = 1 - Math.sqrt(dist2) / radiusPx;
            const val = t * t * (3 - 2 * t) * power;
            const i = gy * cols + gx;
            if (val > trail[i]) trail[i] = Math.min(1, val);
          }
        }
      }
    };

    const mapPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const sx = w / Math.max(1, rect.width);
      const sy = h / Math.max(1, rect.height);
      return {
        x: (clientX - rect.left) * sx,
        y: (clientY - rect.top) * sy,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = mapPointer(e.clientX, e.clientY);
      pointer.x = pt.x;
      pointer.y = pt.y;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onClick = (e: MouseEvent) => {
      const pt = mapPointer(e.clientX, e.clientY);
      bursts.push({
        x: pt.x,
        y: pt.y,
        r: 12,
        maxR: Math.max(w, h) * 0.58,
        strength: 1,
      });
    };

    let lastFrameAt = 0;

    const frame = (now: number) => {
      rafId = 0;
      if (!visible || document.hidden) return;

      const active = pointer.active || bursts.length > 0;
      const interval = active ? 0 : 1000 / 30;

      if (w > 1 && h > 1 && (lastFrameAt === 0 || now - lastFrameAt >= interval)) {
        lastFrameAt = now;
        const timeSec = now * 0.001;

        if (!pointer.active && !reducedMotion) {
          const wx = w * (0.5 + 0.28 * Math.sin(timeSec * 0.55));
          const wy = h * (0.5 + 0.24 * Math.cos(timeSec * 0.43));
          injectHeat(wx, wy, revealRadius * 0.85, 0.72);
        }

        if (pointer.active) {
          injectHeat(pointer.x, pointer.y, revealRadius, 1);
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.r += 14;
          b.strength *= 0.94;
          injectHeat(b.x, b.y, b.r, b.strength);
          if (b.r > b.maxR || b.strength < 0.05) {
            bursts.splice(i, 1);
          }
        }

        ctx.drawImage(ditherCanvas, 0, 0);

        for (let gy = 0; gy < rows; gy++) {
          const y = gy * safePixelSize;
          for (let gx = 0; gx < cols; gx++) {
            const idx = gy * cols + gx;
            const v = trail[idx];
            if (v > 0.015) {
              const x = gx * safePixelSize;
              const bayer = BAYER_4X4[((gy & 3) << 2) | (gx & 3)];
              if (v > bayer * 0.75 + 0.06) {
                ctx.globalAlpha = Math.min(1, v * 1.45);
                ctx.drawImage(
                  colorCanvas,
                  x,
                  y,
                  safePixelSize,
                  safePixelSize,
                  x,
                  y,
                  safePixelSize,
                  safePixelSize
                );
              }
              trail[idx] = v * linger;
              if (trail[idx] < 0.01) trail[idx] = 0;
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      if (!reducedMotion && visible && !document.hidden) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const wake = () => {
      if (!rafId && visible && !document.hidden && !reducedMotion) {
        lastFrameAt = 0;
        rafId = requestAnimationFrame(frame);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        wake();
      }
    };

    const io = new IntersectionObserver(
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
    io.observe(canvas);

    resize();
    const ro = new ResizeObserver(scheduleResize);
    ro.observe(container);

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [imageSrc, pixelSize, revealRadius, linger, fit]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none cursor-crosshair ${className}`}
      role="img"
      aria-label="Interactive colorful dither veil artwork. Move pointer or click to reveal colors."
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}

export default DitherVeil;
