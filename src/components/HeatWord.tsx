import React, { useEffect, useRef, useState } from 'react';

/* ══ Heat word ════════════════════════════════════════════
   Adapted from the user's HeatWord field-and-LUT thermal shader.
   Draws the blurred word into a greyscale height field; cursor
   presence melts/cools the core while a 256-entry thermal palette
   maps every pixel's brightness into vivid heat colors.
   ═════════════════════════════════════════════════════════ */

const LOGICAL_W = 540;
// Extra vertical canvas breathing room (in logical px) added to both the top and bottom
// so the thermal glow halo never clips—increase or decrease this without changing letter size.
const VERTICAL_GLOW_PAD = 10;
const LOGICAL_H = 192 + VERTICAL_GLOW_PAD * 2;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const FACE = { family: 'Plus Jakarta Sans', weight: 800 };

export const SHAPES = ['Word', 'Dots', 'Asterisk'] as const;
export const PALETTE_NAMES = ['Neon', 'Fire', 'Sea', 'Pop'] as const;
export type PaletteName = (typeof PALETTE_NAMES)[number];

function rng(seed: number) {
  let t = seed * 9301 + 49297;
  return () => {
    t = (t * 9301 + 49297) % 233280;
    return t / 233280;
  };
}

function line(g: CanvasRenderingContext2D, pts: [number, number][]) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}

type Hand = { x: number; y: number; on: number; area: number };

function drawShape(
  g: CanvasRenderingContext2D,
  shape: string,
  w: number,
  h: number,
  r: number,
  seed: number,
  hand?: Hand
) {
  const rand = rng(seed);
  const cx = w / 2;
  const cy = h / 2;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (shape === 'Dots') {
    const cols = 7;
    const rows = 3;
    const reach = 82 * r * (hand?.area ?? 1);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = cx + (i - (cols - 1) / 2) * 58 * r + (rand() - 0.5) * 12 * r;
        const y = cy + (j - (rows - 1) / 2) * 50 * r + (rand() - 0.5) * 10 * r;
        let rad = (13 + rand() * 9) * r;
        if (hand && hand.on > 0.002) {
          const d2 = ((x - hand.x) ** 2 + (y - hand.y) ** 2) / (reach * reach);
          rad *= 1 + 0.75 * hand.on * Math.exp(-d2);
        }
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else if (shape === 'Asterisk') {
    g.lineWidth = 22 * r;
    const n = 3 + Math.floor(rand() * 2);
    const turn = rand() * Math.PI;
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * Math.PI;
      const c = Math.cos(a) * 86 * r;
      const sn = Math.sin(a) * 86 * r;
      line(g, [
        [cx - c, cy - sn],
        [cx + c, cy + sn],
      ]);
    }
  }
}

async function ensureFont() {
  try {
    if (document.fonts?.load) {
      await Promise.race([
        document.fonts.load(`${FACE.weight} 120px "${FACE.family}"`),
        new Promise((resolve) => window.setTimeout(resolve, 750)),
      ]);
    }
  } catch {
    // Fallback sans-serif
  }
}

type Stops = [number, [number, number, number]][];

export const PALETTES: Record<PaletteName, Stops> = {
  Neon: [
    [0.0, [255, 150, 225]],
    [0.1, [255, 90, 190]],
    [0.2, [255, 50, 60]],
    [0.32, [255, 150, 40]],
    [0.42, [255, 228, 100]],
    [0.54, [120, 215, 255]],
    [0.68, [40, 120, 245]],
    [0.84, [12, 44, 150]],
    [1.0, [6, 18, 80]],
  ],
  Fire: [
    [0.0, [255, 238, 180]],
    [0.16, [255, 200, 80]],
    [0.34, [255, 130, 30]],
    [0.52, [228, 58, 28]],
    [0.72, [150, 18, 44]],
    [0.88, [74, 6, 42]],
    [1.0, [30, 2, 24]],
  ],
  Sea: [
    [0.0, [210, 255, 225]],
    [0.16, [110, 245, 175]],
    [0.34, [40, 215, 200]],
    [0.52, [40, 150, 235]],
    [0.72, [80, 70, 205]],
    [0.88, [60, 20, 130]],
    [1.0, [24, 8, 60]],
  ],
  Pop: [
    [0.0, [255, 225, 240]],
    [0.16, [255, 160, 210]],
    [0.34, [245, 110, 190]],
    [0.52, [180, 110, 255]],
    [0.72, [100, 150, 255]],
    [0.88, [40, 70, 190]],
    [1.0, [20, 24, 100]],
  ],
};

const FLOOR = 30;

function buildTable(STOPS: Stops) {
  const t = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    if (i < FLOOR) {
      t[i * 4 + 3] = 0;
      continue;
    }
    const u = (i - FLOOR) / (255 - FLOOR);
    let k = 0;
    while (k < STOPS.length - 2 && u > STOPS[k + 1][0]) k++;
    const [u0, c0] = STOPS[k];
    const [u1, c1] = STOPS[k + 1];
    const f = clamp((u - u0) / (u1 - u0), 0, 1);
    for (let c = 0; c < 3; c++) t[i * 4 + c] = c0[c] + (c1[c] - c0[c]) * f;
    t[i * 4 + 3] = 255 * clamp((i - FLOOR) / 24, 0, 1);
  }
  return t;
}

const LUTS = new Map<string, Uint8ClampedArray>();
function getLut(name: string) {
  let t = LUTS.get(name);
  if (!t) {
    t = buildTable(PALETTES[name as PaletteName] ?? PALETTES.Neon);
    LUTS.set(name, t);
  }
  return t;
}

const GREY = [154, 154, 162];
const GREY_A = new Uint8ClampedArray(256);
for (let i = 0; i < 256; i++) GREY_A[i] = 255 * clamp((i - 66) / 42, 0, 1);

export interface HeatWordProps {
  word?: string;
  heat?: number;
  soft?: number;
  area?: number;
  colors?: PaletteName;
  shape?: (typeof SHAPES)[number];
  align?: 'left' | 'right';
  visible?: boolean;
  className?: string;
  onPaletteChange?: (next: PaletteName) => void;
}

export function HeatWord({
  word = 'Alaa',
  heat = 65,
  soft = 42,
  area = 58,
  colors: initialColors = 'Neon',
  shape: startShape = 'Word',
  align = 'left',
  visible = true,
  className = '',
  onPaletteChange,
}: HeatWordProps) {
  const [seed, setSeed] = useState(42);
  const [shape, setShape] = useState<string>(startShape);
  const [palette, setPalette] = useState<PaletteName>(initialColors);

  useEffect(() => setShape(startShape), [startShape]);
  useEffect(() => setPalette(initialColors), [initialColors]);

  const containerRef = useRef<HTMLDivElement>(null);
  const shown = useRef<HTMLCanvasElement>(null);
  const st = useRef({
    base: null as HTMLCanvasElement | null,
    work: null as HTMLCanvasElement | null,
    px: 0.35,
    py: 0.55,
    tx: 0.35,
    ty: 0.55,
    power: 0,
    want: 0,
    grow: 0,
    sweep: 0,
    raf: 0,
    ratio: 1,
    swollen: false,
    built: false,
    inView: true,
    lastPaint: 0,
  });

  const knobs = useRef({ heat, soft, area, colors: palette, word, visible, align });
  knobs.current = { heat, soft, area, colors: palette, word, visible, align };

  const spread = () => 0.5 + clamp(knobs.current.area, 0, 100) / 100;

  const field = () => {
    const s = st.current;
    const base = s.base;
    if (!base) return;
    const r = s.ratio;
    const w = base.width;
    const h = base.height;
    const g = base.getContext('2d');
    if (!g) return;

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = 'transparent';
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);

    const blur = (7 + (clamp(knobs.current.soft, 0, 100) / 100) * 18) * r;
    const off = w * 3;
    g.shadowColor = '#fff';
    g.shadowBlur = blur;
    g.shadowOffsetX = off;
    g.fillStyle = '#fff';
    g.strokeStyle = '#fff';

    if (shape !== 'Word') {
      g.save();
      g.translate(-off, 0);
      const hand = { x: s.px * w, y: s.py * h, on: s.power, area: spread() };
      drawShape(g, shape, w, h, r, seed, hand);
      drawShape(g, shape, w, h, r, seed, hand);
      g.restore();
      return;
    }

    const activeWord = knobs.current.word;
    const f = `"${FACE.family}", system-ui, sans-serif`;
    const refSize = 200 * r;
    g.font = `${FACE.weight} ${refSize}px ${f}`;
    const measured = g.measureText(activeWord).width || 1;
    // Keep "Alaa" at its full width-fitted size while hugging the tight canvas height
    const size = refSize * ((w * 0.94) / measured);
    g.font = `${FACE.weight} ${size}px ${f}`;
    const metrics = g.measureText(activeWord);
    const ascent = metrics.actualBoundingBoxAscent || size * 0.72;
    const descent = metrics.actualBoundingBoxDescent || size * 0.04;
    const isRight = knobs.current.align === 'right';
    g.textAlign = isRight ? 'right' : 'left';
    g.textBaseline = 'alphabetic';

    const drawX = isRight ? w * 0.97 : w * 0.025;
    const drawY = (h + ascent - descent) / 2;
    g.fillText(activeWord, drawX - off, drawY);
    g.fillText(activeWord, drawX - off, drawY);
  };

  const build = () => {
    const s = st.current;
    // Keep internal canvas crisp while guaranteeing 60fps per-pixel LUT work
    const r = 1;
    s.ratio = r;
    const w = Math.round(LOGICAL_W * r);
    const h = Math.round(LOGICAL_H * r);
    const base = s.base ?? document.createElement('canvas');
    base.width = w;
    base.height = h;
    s.base = base;
    if (!s.work) s.work = document.createElement('canvas');
    s.work.width = w;
    s.work.height = h;
    const c = shown.current;
    if (!c) return;
    c.width = w;
    c.height = h;
    s.built = true;
    field();
  };

  const paint = (timeSec: number) => {
    const s = st.current;
    const c = shown.current;
    if (!c || !s.base || !s.work) return;
    const w = c.width;
    const h = c.height;

    if (shape === 'Dots' && (s.power > 0.002 || s.swollen)) {
      field();
      s.swollen = s.power > 0.002;
    }

    const g = s.work.getContext('2d', { willReadFrequently: true });
    const outCtx = c.getContext('2d');
    if (!g || !outCtx) return;

    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);

    g.globalAlpha = s.grow;
    g.drawImage(s.base, 0, 0);
    g.globalAlpha = 1;

    // Gentle living thermal wave + initial reveal sweep so "Alaa" looks vibrant at rest
    // while erupting into full liquid melting right under the cursor.
    const sweepActive = s.sweep < 1 ? Math.sin(s.sweep * Math.PI) : 0;
    const ambientX = (0.18 + 0.64 * (0.5 + 0.5 * Math.sin(timeSec * 0.45))) * w;
    const ambientY = (0.48 + 0.16 * Math.cos(timeSec * 0.62)) * h;
    const sweepX = s.sweep * w;

    const effectivePower = Math.max(s.power, sweepActive * 0.82, 0.34 * s.grow);
    const activeX = s.power > 0.05 ? s.px * w : sweepActive > 0.05 ? sweepX : ambientX;
    const activeY = s.power > 0.05 ? s.py * h : sweepActive > 0.05 ? h * 0.52 : ambientY;

    if (effectivePower > 0.002) {
      const rad =
        (s.power > 0.05 ? 78 + (knobs.current.heat / 100) * 72 : 160) *
        s.ratio *
        spread();
      const amt =
        effectivePower *
        (s.power > 0.05 ? 0.36 + (knobs.current.heat / 100) * 0.56 : 0.44);

      g.globalCompositeOperation = 'multiply';
      const cool = g.createRadialGradient(activeX, activeY, 0, activeX, activeY, rad);
      const v = (k: number) => Math.round(255 * (1 - amt * k));
      cool.addColorStop(0, `rgb(${v(1)},${v(1)},${v(1)})`);
      cool.addColorStop(0.45, `rgb(${v(0.58)},${v(0.58)},${v(0.58)})`);
      cool.addColorStop(1, 'rgb(255,255,255)');
      g.fillStyle = cool;
      g.fillRect(0, 0, w, h);
    }

    const src = g.getImageData(0, 0, w, h).data;
    const LUT = getLut(knobs.current.colors);
    const out = outCtx.createImageData(w, h);
    const d = out.data;

    const cx = s.px * w;
    const cy = s.py * h;
    const R = (118 + (knobs.current.heat / 100) * 78) * s.ratio * spread();
    const R2 = R * R;
    const on = s.power;

    // Subtle baseline thermal presence across the letters (evokes the reference hero screenshot)
    // that surges to 100% intensity & liquid melt under the cursor.
    const baseThermal = 0.58 * s.grow + sweepActive * 0.38;

    for (let y = 0, i = 0; y < h; y++) {
      const dy2 = (y - cy) * (y - cy);
      for (let x = 0; x < w; x++, i += 4) {
        const f = src[i];
        const v = f * 4;
        let m = baseThermal;

        if (on > 0.002) {
          const q = ((x - cx) * (x - cx) + dy2) / R2;
          if (q < 1) {
            const t = 1 - q;
            const cursorBlend = on * t * t * (3 - 2 * t);
            m = Math.min(1, m + cursorBlend * (1 - m * 0.45));
          }
        }

        const ga = GREY_A[f];
        if (m <= 0.001) {
          d[i] = GREY[0];
          d[i + 1] = GREY[1];
          d[i + 2] = GREY[2];
          d[i + 3] = ga;
          continue;
        }
        const k = 1 - m;
        d[i] = GREY[0] * k + LUT[v] * m;
        d[i + 1] = GREY[1] * k + LUT[v + 1] * m;
        d[i + 2] = GREY[2] * k + LUT[v + 2] * m;
        d[i + 3] = ga * k + LUT[v + 3] * m;
      }
    }

    outCtx.putImageData(out, 0, 0);
  };

  const run = () => {
    const s = st.current;
    if (s.raf || !s.inView || document.hidden) return;
    let prev = performance.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const step = (t: number) => {
      if (!s.inView || document.hidden) {
        s.raf = 0;
        return;
      }

      const dt = Math.min(0.05, (t - prev) / 1000);
      prev = t;
      const k = 1 - Math.pow(0.002, dt);
      s.px += (s.tx - s.px) * k;
      s.py += (s.ty - s.py) * k;
      s.power += (s.want - s.power) * (1 - Math.pow(0.01, dt));
      if (knobs.current.visible) {
        s.grow = Math.min(1, s.grow + dt / (reducedMotion ? 0.05 : 0.95));
        if (s.grow > 0.25 && s.sweep < 1) {
          s.sweep = Math.min(1, s.sweep + dt / 1.35);
        }
      }

      // Full 60fps while revealing or hovering; throttle gentle ambient shimmer to ~24fps
      const interactive =
        s.grow < 1 ||
        s.sweep < 1 ||
        s.want > 0 ||
        s.power > 0.008 ||
        Math.abs(s.tx - s.px) > 0.002 ||
        Math.abs(s.ty - s.py) > 0.002;
      if (interactive || t - s.lastPaint >= 42) {
        s.lastPaint = t;
        paint(t / 1000);
      }

      // Keep gently alive only while in view, visible, and not reduced motion
      if (!reducedMotion && knobs.current.visible) {
        s.raf = requestAnimationFrame(step);
      } else {
        const still =
          s.grow >= 1 &&
          Math.abs(s.want - s.power) < 0.004 &&
          Math.abs(s.tx - s.px) < 0.001 &&
          Math.abs(s.ty - s.py) < 0.001;
        if (still && s.want === 0) s.power = 0;
        s.raf = still ? 0 : requestAnimationFrame(step);
        if (still) paint(t / 1000);
      }
    };
    s.raf = requestAnimationFrame(step);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const s = st.current;

    const io = new IntersectionObserver(
      (entries) => {
        s.inView = entries.some((entry) => entry.isIntersecting);
        if (s.inView && s.built && knobs.current.visible) {
          run();
        } else if (!s.inView && s.raf) {
          cancelAnimationFrame(s.raf);
          s.raf = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(el);

    const onVisibility = () => {
      if (!document.hidden && s.inView && s.built && knobs.current.visible) {
        run();
      } else if (document.hidden && s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = st.current;
    let live = true;
    ensureFont().then(() => {
      if (!live) return;
      build();
      if (knobs.current.visible) {
        s.grow = 0;
        s.sweep = 0;
        run();
      }
    });
    return () => {
      live = false;
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, seed, word]);

  useEffect(() => {
    const s = st.current;
    if (visible && s.built) {
      s.grow = 0;
      s.sweep = 0;
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    if (!st.current.base) return;
    build();
    paint(performance.now() / 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soft, palette]);

  const aim = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = st.current;
    s.tx = clamp((e.clientX - r.left) / r.width, 0, 1);
    s.ty = clamp((e.clientY - r.top) / r.height, 0, 1);
  };

  const handleCyclePalette = () => {
    const idx = PALETTE_NAMES.indexOf(palette);
    const next = PALETTE_NAMES[(idx + 1) % PALETTE_NAMES.length];
    setPalette(next);
    setSeed((n) => n + 1);
    onPaletteChange?.(next);
    st.current.sweep = 0;
    run();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full select-none cursor-pointer transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      } ${className}`}
      onPointerEnter={(e) => {
        aim(e);
        const s = st.current;
        s.px = s.tx;
        s.py = s.ty;
        s.want = 1;
        run();
      }}
      onPointerMove={(e) => {
        aim(e);
        st.current.want = 1;
        run();
      }}
      onPointerLeave={() => {
        st.current.want = 0;
        run();
      }}
      onClick={handleCyclePalette}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCyclePalette();
        }
      }}
      aria-label={`${word} interactive heat map. Move cursor to melt strokes, click to cycle thermal palette (${palette}).`}
    >
      <canvas
        ref={shown}
        className="block w-full h-auto"
        style={{ aspectRatio: `${LOGICAL_W} / ${LOGICAL_H}`, fontSize: '16px' }}
        aria-hidden="true"
      />
    </div>
  );
}

export default HeatWord;
