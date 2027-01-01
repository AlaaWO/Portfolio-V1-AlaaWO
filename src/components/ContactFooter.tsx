import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FileText, Github, Linkedin } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolio';
import { DitherVeil } from './DitherVeil';

export function ContactFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [resumeNotice, setResumeNotice] = useState(false);

  // Expanding rectangle scroll animation (compositor-only transform + radius)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;

    const updateExpansion = () => {
      rafId = 0;
      const section = footerRef.current;
      const frame = frameRef.current;
      if (!section || !frame) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Progress goes 0 -> 1 as the footer scrolls into the lower 85% of the viewport
      const raw = (vh - rect.top) / (vh * 0.78);
      const p = Math.min(1, Math.max(0, raw));
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);

      const scaleX = 0.86 + eased * 0.14;
      const scaleY = 0.92 + eased * 0.08;
      const radius = 38 - eased * 18;

      frame.style.transform = `scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`;
      frame.style.borderRadius = `${radius.toFixed(1)}px`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateExpansion);
    };

    updateExpansion();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleResumeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (PORTFOLIO_CONFIG.links.resume === '#resume') {
      e.preventDefault();
      setResumeNotice((prev) => !prev);
    }
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative w-full overflow-hidden px-4 pb-10 pt-16 sm:px-8 sm:pb-14 sm:pt-24"
      style={{ backgroundColor: 'var(--color-bg-space)' }}
      aria-label="Contact footer"
    >
      {/* Expanding Rectangular Container */}
      <div
        ref={frameRef}
        className="mx-auto w-full max-w-[1380px] overflow-hidden border border-white/12 bg-[#0d0b14] shadow-[0_30px_90px_rgba(0,0,0,0.65)] will-change-transform"
        style={{ borderRadius: '20px' }}
      >
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Left Side: Interactive Mineral Moon Dither Veil */}
          <div className="relative min-h-[360px] bg-[#050408] sm:min-h-[440px] lg:col-span-6 lg:min-h-[540px]">
            <DitherVeil
              imageSrc={PORTFOLIO_CONFIG.ditherFooterImage}
              pixelSize={5}
              revealRadius={130}
              linger={0.945}
              fit="contain"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-6">
              <p className="font-mono-light text-xs tracking-[0.12em] text-white/80">
                Move cursor or tap to part the veil
              </p>
            </div>
          </div>

          {/* Right Side: Contact Links (Resume, GitHub, LinkedIn) */}
          <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-6 lg:p-14">
            <div>
              <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-white [text-wrap:balance]">
                Let&apos;s connect.
              </h2>
            </div>

            {/* Links Stack */}
            <nav aria-label="Contact links" className="my-10 divide-y divide-white/10 border-y border-white/10">
              <a
                href={PORTFOLIO_CONFIG.links.resume}
                onClick={handleResumeClick}
                target={PORTFOLIO_CONFIG.links.resume === '#resume' ? undefined : '_blank'}
                rel={PORTFOLIO_CONFIG.links.resume === '#resume' ? undefined : 'noopener noreferrer'}
                className="group flex items-center justify-between py-5 text-white transition-colors hover:text-[#ffa979]"
              >
                <span className="flex items-center gap-4">
                  <FileText className="h-5 w-5 text-white/60 transition-colors group-hover:text-[#ffa979]" />
                  <span className="text-xl sm:text-2xl font-medium tracking-tight">Resume</span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-white/45 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#ffa979]" />
              </a>

              <a
                href={PORTFOLIO_CONFIG.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-5 text-white transition-colors hover:text-[#78d7ff]"
              >
                <span className="flex items-center gap-4">
                  <Github className="h-5 w-5 text-white/60 transition-colors group-hover:text-[#78d7ff]" />
                  <span className="text-xl sm:text-2xl font-medium tracking-tight">GitHub</span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-white/45 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#78d7ff]" />
              </a>

              <a
                href={PORTFOLIO_CONFIG.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-5 text-white transition-colors hover:text-[#ff96e1]"
              >
                <span className="flex items-center gap-4">
                  <Linkedin className="h-5 w-5 text-white/60 transition-colors group-hover:text-[#ff96e1]" />
                  <span className="text-xl sm:text-2xl font-medium tracking-tight">LinkedIn</span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-white/45 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#ff96e1]" />
              </a>
            </nav>

            {resumeNotice && (
              <p className="mb-6 font-mono-light text-xs leading-relaxed text-[#ffa979]">
                Place your PDF in <span className="text-white">/public/resume.pdf</span> and set{' '}
                <span className="text-white">links.resume</span> in{' '}
                <span className="text-white">src/data/portfolio.ts</span> to link directly to your
                resume.
              </p>
            )}

            {/* Quiet Bottom Credits */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 font-mono-light text-xs text-white/45">
              <span>© {new Date().getFullYear()} {PORTFOLIO_CONFIG.name} WO</span>
              <span>V1</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default ContactFooter;
