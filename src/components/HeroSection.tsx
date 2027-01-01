import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolio';
import { playKeyTickSound } from '../utils/penAudio';
import { Aurora } from './Aurora';
import { HeatWord, type PaletteName } from './HeatWord';
import { Noise } from './Noise';

interface DustParticle {
  // Base normalized position inside the bottom-left "Alaa" bounding region
  ox: number;
  oy: number;
  // Outward galaxy-dust trajectory
  angle: number;
  speed: number;
  swirl: number;
  size: number;
  color: string;
  alpha: number;
  phase: number;
}

const HEAT_DUST_COLORS = [
  '#ff96e1',
  '#ff5abe',
  '#ff323c',
  '#ff9628',
  '#ffe464',
  '#78d7ff',
  '#2878f5',
  '#f1ecff',
];

function createDustField(count: number): DustParticle[] {
  const list: DustParticle[] = [];
  for (let i = 0; i < count; i++) {
    const ox = 0.24 + Math.random() * 0.72;
    const oy = 0.52 + Math.random() * 0.42;
    const dx = ox - 0.62;
    const dy = oy - 0.74;
    const baseAngle = Math.atan2(dy, dx);
    list.push({
      ox,
      oy,
      angle: baseAngle + (Math.random() - 0.5) * 1.15,
      speed: 0.35 + Math.random() * 1.45,
      swirl: (Math.random() - 0.5) * 2.2,
      size: 0.8 + Math.random() * 2.6,
      color: HEAT_DUST_COLORS[Math.floor(Math.random() * HEAT_DUST_COLORS.length)],
      alpha: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return list;
}

export function HeroSection() {
  const runwayRef = useRef<HTMLElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const greetingRef = useRef<HTMLDivElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);

  // Intro choreography states
  const [runId, setRunId] = useState(0);
  const [typedHello, setTypedHello] = useState('');
  const [helloDone, setHelloDone] = useState(false);
  const [typedIam, setTypedIam] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [alaaVisible, setAlaaVisible] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [palette, setPalette] = useState<PaletteName>('Neon');

  // 3-second idle "scroll to dive in" prompt
  const [showScrollPrompt, setShowScrollPrompt] = useState(false);
  const idleTimerRef = useRef<number | null>(null);

  // Scroll + breathing physics state
  const scrollState = useRef({
    targetP: 0,
    visualP: 0,
    lastScrollAt: 0,
    hasScrolled: false,
  });

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Replayable hero intro sequence:
  // 1) "Hello," typed character-by-character with key-tick sound
  // 2) "I am" typed character-by-character with the same cadence and key-tick sound
  // 3) "Alaa" fades in with heat-map interactivity
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setTypedHello(PORTFOLIO_CONFIG.greetingScript);
      setHelloDone(true);
      setTypedIam(PORTFOLIO_CONFIG.greetingMono);
      setTypingDone(true);
      setAlaaVisible(true);
      return;
    }

    let cancelled = false;
    const timeouts: number[] = [];

    setTypedHello('');
    setHelloDone(false);
    setTypedIam('');
    setTypingDone(false);
    setAlaaVisible(false);

    const helloText = PORTFOLIO_CONFIG.greetingScript;
    const iamText = PORTFOLIO_CONFIG.greetingMono;
    const stepDelay = 145;
    const initialDelay = 120;

    const triggerTick = () => {
      void playKeyTickSound(soundEnabledRef.current).then((played) => {
        if (!cancelled && soundEnabledRef.current && !played) {
          setAudioBlocked(true);
        } else if (!cancelled && played) {
          setAudioBlocked(false);
        }
      });
    };

    // Type "Hello," character-by-character
    for (let idx = 1; idx <= helloText.length; idx++) {
      const id = window.setTimeout(() => {
        if (cancelled) return;
        setTypedHello(helloText.slice(0, idx));
        triggerTick();
        if (idx === helloText.length) {
          setHelloDone(true);
        }
      }, initialDelay + (idx - 1) * stepDelay);
      timeouts.push(id);
    }

    // Continue seamlessly into "I am" at the same typing cadence
    const iamStartDelay = initialDelay + helloText.length * stepDelay + 120;
    for (let idx = 1; idx <= iamText.length; idx++) {
      const id = window.setTimeout(() => {
        if (cancelled) return;
        setTypedIam(iamText.slice(0, idx));
        triggerTick();
        if (idx === iamText.length) {
          const doneId = window.setTimeout(() => {
            if (cancelled) return;
            setTypingDone(true);
            setAlaaVisible(true);
          }, 220);
          timeouts.push(doneId);
        }
      }, iamStartDelay + (idx - 1) * stepDelay);
      timeouts.push(id);
    }

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [runId]);

  // 3-second idle prompt in Hero section ("scroll to dive in")
  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (scrollState.current.targetP > 0.05) {
      setShowScrollPrompt(false);
      return;
    }
    idleTimerRef.current = window.setTimeout(() => {
      if (scrollState.current.targetP <= 0.05) {
        setShowScrollPrompt(true);
      }
    }, 3000);
  }, []);

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [resetIdleTimer]);

  // Scroll-driven inflation, galaxy dust dispersion, and breathing recoil
  useEffect(() => {
    const particles = createDustField(520);
    let rafId = 0;
    let heroInView = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resizeCanvas = () => {
      const canvas = dustCanvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };

    const wakeLoop = () => {
      if (!rafId && heroInView && !document.hidden) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const computeScrollProgress = (immediate = false) => {
      const el = runwayRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.visualViewport?.height || window.innerHeight || 1;
      const scrollable = el.offsetHeight - vh;
      const raw =
        window.scrollY <= 2 || rect.top >= 0 || scrollable <= 1
          ? 0
          : Math.min(1, Math.max(0, -rect.top / scrollable));
      const prev = scrollState.current.targetP;
      if (immediate) {
        scrollState.current.targetP = raw;
        scrollState.current.visualP = raw;
      }
      if (immediate || Math.abs(raw - prev) > 0.0005) {
        scrollState.current.targetP = raw;
        scrollState.current.lastScrollAt = performance.now();
        if (raw > 0.04) {
          scrollState.current.hasScrolled = true;
          setShowScrollPrompt(false);
        } else {
          resetIdleTimer();
        }
        wakeLoop();
      }
    };

    const handleScroll = () => computeScrollProgress(false);
    const handleResize = () => {
      resizeCanvas();
      computeScrollProgress(true);
      wakeLoop();
    };

    const renderLoop = (now: number) => {
      rafId = 0;
      if (!heroInView || document.hidden) return;

      const s = scrollState.current;
      // Defensive fail-safe: at the top of the page, never allow stale scroll progress to veil the Hero
      if (window.scrollY <= 2 && s.targetP !== 0) {
        s.targetP = 0;
        s.visualP = 0;
      }
      const sinceScroll = now - s.lastScrollAt;

      // Breathing recoil when the user pauses mid-scroll
      const isMidScrollBreathing =
        !reducedMotion && s.targetP > 0.03 && s.targetP < 0.88;
      let desiredP = s.targetP;
      if (isMidScrollBreathing && sinceScroll > 130) {
        const settle = Math.min(1, (sinceScroll - 130) / 480);
        const recoil = 0.048 * settle * Math.min(1, s.targetP * 3);
        const breath = Math.sin((sinceScroll - 130) / 520) * 0.018 * settle;
        desiredP = Math.max(0, s.targetP - recoil + breath);
      }

      // Smooth spring lerp
      s.visualP += (desiredP - s.visualP) * (reducedMotion ? 1 : 0.1);
      if (Math.abs(desiredP - s.visualP) < 0.0003) {
        s.visualP = desiredP;
      }
      const p = s.visualP;

      // 1) Greeting fades upward quickly
      if (greetingRef.current) {
        const gFade = Math.max(0, 1 - p / 0.28);
        greetingRef.current.style.opacity = `${gFade}`;
        greetingRef.current.style.transform = `translate3d(0, ${-p * 70}px, 0)`;
      }

      // 2) "Alaa" inflates and blurs outward like galaxy dust
      if (wordWrapRef.current) {
        const scale = 1 + Math.pow(p, 1.35) * 4.2;
        const blurPx = Math.pow(p, 1.15) * 34;
        const opacity = p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.36);
        wordWrapRef.current.style.transform = `scale(${scale.toFixed(4)}) translate3d(${(-p * 8).toFixed(2)}%, ${(-p * 14).toFixed(2)}%, 0)`;
        wordWrapRef.current.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        wordWrapRef.current.style.opacity = `${opacity.toFixed(4)}`;
      }

      // 3) Cosmic black veil consumes the viewport cleanly into the Black Hole section (#08050a)
      if (veilRef.current) {
        const veilAlpha = p < 0.58 ? 0 : Math.min(1, (p - 0.58) / 0.34);
        veilRef.current.style.opacity = `${veilAlpha.toFixed(4)}`;
      }

      // 4) Galaxy dust particle dispersion canvas
      const canvas = dustCanvasRef.current;
      const dustActive = p > 0.015 && p < 0.99 && !reducedMotion;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          if (dustActive) {
            const dustIntensity =
              p < 0.25 ? p / 0.25 : p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.26);
            const dpr = w / Math.max(1, window.innerWidth);
            const timeSec = now * 0.001;
            const spreadDist = Math.pow(p, 1.1) * Math.max(w, h) * 0.78;

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            for (let i = 0; i < particles.length; i++) {
              const pt = particles[i];
              const swirlAngle = pt.angle + p * pt.swirl;
              const px = pt.ox * w + Math.cos(swirlAngle) * spreadDist * pt.speed;
              const py = pt.oy * h + Math.sin(swirlAngle) * spreadDist * pt.speed;
              const twinkle = 0.65 + 0.35 * Math.sin(timeSec * 3.2 + pt.phase);
              const radius = pt.size * dpr * (0.7 + p * 1.9);
              const alpha = pt.alpha * dustIntensity * twinkle * 0.85;

              if (alpha <= 0.01) continue;
              ctx.globalAlpha = alpha;
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.arc(px, py, radius, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }
      }

      // Only keep animating while spring is settling, breathing mid-scroll, or dust is visible
      const needsMoreFrames =
        Math.abs(desiredP - s.visualP) > 0.0003 || isMidScrollBreathing || dustActive;
      if (needsMoreFrames) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        heroInView = entries.some((entry) => entry.isIntersecting);
        if (heroInView) {
          computeScrollProgress(false);
          wakeLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0 }
    );
    if (runwayRef.current) {
      io.observe(runwayRef.current);
    }

    const onVisibility = () => {
      if (!document.hidden && heroInView) {
        wakeLoop();
      } else if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resizeCanvas();
    computeScrollProgress(true);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    window.visualViewport?.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', onVisibility);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && runwayRef.current
        ? new ResizeObserver(handleResize)
        : null;
    if (resizeObserver && runwayRef.current) {
      resizeObserver.observe(runwayRef.current);
    }
    wakeLoop();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver?.disconnect();
    };
  }, [resetIdleTimer]);

  const handleReplayWithSound = () => {
    setSoundEnabled(true);
    setAudioBlocked(false);
    setRunId((n) => n + 1);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next && audioBlocked) {
      setAudioBlocked(false);
      void playKeyTickSound(true);
    }
  };

  return (
    <section
      id="hero"
      ref={runwayRef}
      className="relative h-[235vh] w-full bg-black"
      aria-label="Hero introduction"
    >
      <div className="sticky top-0 h-[100dvh] min-h-[100svh] w-full overflow-hidden bg-black">
        {/* React Bits Aurora WebGL2 background */}
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <Aurora
            direction="bottom"
            scale={3}
            amplitude={2}
            blend={0}
            colorStops={['#5227FF', '#9cd446', '#5227FF']}
            glow={2}
          />
        </div>

        {/* Galaxy dust canvas overlay for scroll dispersion */}
        <canvas
          ref={dustCanvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          aria-hidden="true"
        />

        {/* Analog film grain & vertical scratches overlay (React Bits Noise) */}
        <Noise
          fps={4}
          size={0.5}
          opacity={0.08}
          blendMode="normal"
          scratches={0.3}
          zIndex={25}
        />

        {/* Deep cosmic veil that smoothly bridges Hero into the Black Hole section */}
        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 z-30 opacity-0"
          style={{ backgroundColor: 'var(--color-bg-space)' }}
          aria-hidden="true"
        />

        {/* Main Hero Composition:
            Desktop landscape stays bottom-anchored (pb-28); portrait tablet & mobile center cleanly above the scroll prompt */}
        <div className="relative z-10 flex h-full w-full flex-col justify-end portrait:justify-center px-5 pt-16 pb-32 sm:px-10 sm:pt-12 sm:pb-32 lg:px-14 lg:landscape:pt-0 lg:landscape:pb-28">
          <div className="relative w-full">
            {/* Greeting Row positioned above "Alaa" */}
            <div
              ref={greetingRef}
              className="mb-1 sm:mb-2 pl-2 sm:pl-[53.1px] flex min-h-[clamp(2.96rem,7.18vw,5.82rem)] items-baseline gap-2 sm:gap-3.5 will-change-transform"
            >
              {/* "Hello," typed character-by-character matching "I am" */}
              <span className="relative inline-flex items-baseline">
                <span className="font-script block text-[clamp(2.85rem,6.9vw,5.6rem)] leading-none text-white/90 select-none pr-[0.03em]">
                  {typedHello}
                </span>
                {!helloDone && (
                  <span
                    className="animate-caret ml-1 inline-block h-[0.72em] w-[2px] bg-white/75 text-[clamp(2.96rem,7.18vw,5.82rem)]"
                    aria-hidden="true"
                  />
                )}
              </span>

              {/* "I" and "am" in separate spans in Saira, baseline & cap-height aligned to "H" in "Hello," */}
              <span className="font-greeting-sans inline-flex items-baseline text-[clamp(2.96rem,7.18vw,5.82rem)] leading-none tracking-[0.02em] text-white/85">
                <span className="inline-block leading-none">{typedIam.slice(0, 1)}</span>
                <span
                  className={`inline-block leading-none ${typedIam.length > 2 ? 'ml-[0.24em]' : ''}`}
                >
                  {typedIam.length > 2 ? typedIam.slice(2) : ''}
                </span>
                {helloDone && !typingDone && (
                  <span
                    className="animate-caret ml-1 inline-block h-[0.72em] w-[2px] bg-white/75"
                    aria-hidden="true"
                  />
                )}
              </span>
            </div>

            {/* Interactive Heat-Map "Alaa" expanded larger toward the bottom-left corner */}
            <div
              ref={wordWrapRef}
              className="ml-auto w-full max-w-[1260px] origin-bottom-left will-change-transform"
            >
              <HeatWord
                word={PORTFOLIO_CONFIG.name}
                heat={68}
                soft={42}
                area={58}
                colors={palette}
                shape="Word"
                align="left"
                visible={alaaVisible}
                onPaletteChange={setPalette}
              />
            </div>
          </div>
        </div>

        {/* Pen sound toggle & replay affordance (top-left on narrow mobile so bottom stays clear; bottom-left on tablet/desktop) */}
        <div className="pointer-events-auto absolute top-5 left-5 z-20 flex items-center gap-2 sm:top-auto sm:bottom-6 sm:left-10 lg:left-14">
          <button
            type="button"
            onClick={handleToggleSound}
            title={
              audioBlocked
                ? 'Enable pen writing sound'
                : soundEnabled
                  ? 'Mute pen sound'
                  : 'Unmute pen sound'
            }
            aria-label={soundEnabled ? 'Mute pen sound' : 'Unmute pen sound'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.09] hover:text-white cursor-pointer"
          >
            {soundEnabled && !audioBlocked ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={handleReplayWithSound}
            title="Replay intro animation with pen sound"
            aria-label="Replay intro animation with pen sound"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/70 transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.09] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* 3-second idle "scroll to dive in" prompt — always single-line and centered with clean clearance */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-6 z-20 flex justify-center px-6">
          <div
            className={`transition-all duration-700 ease-out ${
              showScrollPrompt ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="font-mono-light whitespace-nowrap text-xs sm:text-sm tracking-[0.18em] text-white/75">
                {PORTFOLIO_CONFIG.scrollPrompt}
              </span>
              <span
                className="animate-gentle-bob block h-6 sm:h-7 w-[1px]"
                style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.65), transparent)' }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
