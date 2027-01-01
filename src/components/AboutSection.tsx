import { useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO_CONFIG } from '../data/portfolio';
import { BlackHole } from './blackhole/BlackHole.jsx';

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const paragraphs = PORTFOLIO_CONFIG.aboutParagraphs;
  const fullText = useMemo(() => paragraphs.join('\n\n'), [paragraphs]);
  const isTypingDone = charCount >= fullText.length;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.22 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Typing animation triggered when the About section fades into view
  useEffect(() => {
    if (!inView) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setCharCount(fullText.length);
      return;
    }

    setCharCount(0);
    let current = 0;
    let timerId = 0;

    const tick = () => {
      if (current >= fullText.length) return;
      const nextChar = fullText[current];
      current += 1;
      setCharCount(current);
      // Natural cadence: slight pause on punctuation and paragraph breaks
      const delay =
        nextChar === '\n'
          ? 240
          : nextChar === '.' || nextChar === '—'
            ? 140
            : nextChar === ','
              ? 75
              : 18;
      timerId = window.setTimeout(tick, delay);
    };

    timerId = window.setTimeout(tick, 450);
    return () => window.clearTimeout(timerId);
  }, [inView, fullText]);

  // Slice rendered text back into structured paragraphs so layout never jumps
  const renderedParagraphs = useMemo(() => {
    const visible = fullText.slice(0, charCount);
    return visible.split('\n\n');
  }, [fullText, charCount]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center"
      style={{ backgroundColor: 'var(--color-bg-space)' }}
      aria-label="About Alaa"
    >
      {/* Top gradient seam blending seamlessly from Hero's black galaxy dust */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36"
        style={{
          background: 'linear-gradient(to bottom, var(--color-bg-space) 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Full-viewport WebGL2 Black Hole background fading in cleanly */}
      <div
        className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-out ${
          inView ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <BlackHole
          style={{ position: 'absolute', inset: 0 }}
          x={isMobile ? 54 : 65}
          y={isMobile ? 74 : 62}
          size={isMobile ? 1.1 : 1.36}
        />
      </div>

      {/* Left-aligned Glassmorphism Bio Panel matching the user's layout sketch */}
      <div className="relative z-20 mx-auto w-full max-w-[1380px] px-5 py-24 sm:px-10 lg:px-14">
        <div
          className={`glass-panel relative w-full max-w-[470px] rounded-[var(--radius-panel)] p-8 sm:p-10 transition-all duration-1000 ease-out ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Header inside glass panel */}
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                {PORTFOLIO_CONFIG.aboutHeading}
              </h2>
              <p className="mt-2 font-mono-light text-xs tracking-[0.06em] text-[var(--color-text-muted)]">
                {PORTFOLIO_CONFIG.aboutTagline}
              </p>
            </div>
          </div>

          <div className="h-[1px] w-full bg-white/10 mb-7" aria-hidden="true" />

          {/* Typed Bio Container (min-height reserves space to prevent vertical jank) */}
          <div className="min-h-[300px] sm:min-h-[340px] space-y-5 text-[15px] sm:text-base leading-[1.75] tracking-[0.01em] text-[var(--color-text-secondary)]">
            {renderedParagraphs.map((para, idx) => {
              const isLastRendered = idx === renderedParagraphs.length - 1;
              return (
                <p key={idx}>
                  {para}
                  {isLastRendered && !isTypingDone && (
                    <span
                      className="animate-caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.15em] bg-[#ffa979]"
                      aria-hidden="true"
                    />
                  )}
                </p>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom gradient seam transitioning cleanly into the starry Skills & Projects section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36"
        style={{
          background: 'linear-gradient(to top, var(--color-bg-space) 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />
    </section>
  );
}

export default AboutSection;
