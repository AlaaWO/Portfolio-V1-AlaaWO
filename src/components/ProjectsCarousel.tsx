import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Code2 } from 'lucide-react';
import { PLACEHOLDER_PROJECTS, type ProjectItem } from '../data/portfolio';

export function ProjectsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);
  const total = PLACEHOLDER_PROJECTS.length;

  const goPrev = useCallback(() => {
    setActiveIndex((idx) => (idx - 1 + total) % total);
    setSelectedNotice(null);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((idx) => (idx + 1) % total);
    setSelectedNotice(null);
  }, [total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext]);

  const current: ProjectItem = PLACEHOLDER_PROJECTS[activeIndex];

  return (
    <div className="mx-auto w-full max-w-[1120px]">
      {/* Carousel Stage */}
      <div className="glass-panel relative overflow-hidden rounded-[var(--radius-panel)] p-6 sm:p-10">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Project Media Preview (Real screenshot when provided, otherwise geometric placeholder) */}
          <div className="lg:col-span-6">
            {current.imageSrc ? (
              <div
                className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[14px] border border-white/12 p-3 sm:p-4 transition-all duration-500"
                style={{
                  background: `radial-gradient(circle at 24% 24%, ${current.accentFrom}35 0%, transparent 56%), radial-gradient(circle at 82% 78%, ${current.accentTo}2e 0%, transparent 55%), #0c0a14`,
                }}
              >
                <img
                  src={current.imageSrc}
                  alt={`${current.title} — ${current.subtitle}`}
                  className="max-h-full max-w-full rounded-[9px] object-contain shadow-[0_18px_42px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
                />
              </div>
            ) : (
              <div
                className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-[14px] border border-white/10 p-6 sm:p-8 transition-all duration-500"
                style={{
                  background: `radial-gradient(circle at 24% 24%, ${current.accentFrom}40 0%, transparent 56%), radial-gradient(circle at 82% 78%, ${current.accentTo}38 0%, transparent 55%), #0c0a14`,
                }}
              >
                {/* Subtle geometric grid artwork */}
                <svg
                  viewBox="0 0 400 300"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`proj-grad-${current.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={current.accentFrom} />
                      <stop offset="100%" stopColor={current.accentTo} />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="200"
                    cy="150"
                    r="92"
                    fill="none"
                    stroke={`url(#proj-grad-${current.id})`}
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="200"
                    cy="150"
                    r="56"
                    fill="none"
                    stroke={`url(#proj-grad-${current.id})`}
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <line x1="40" y1="150" x2="360" y2="150" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
                  <line x1="200" y1="24" x2="200" y2="276" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
                </svg>

                <div className="relative z-10 flex items-center justify-between text-xs font-mono-light text-white/65 tabular-nums">
                  <span>Project {current.index}</span>
                  <span>{current.year}</span>
                </div>

                <div className="relative z-10">
                  <p className="font-mono-light text-xs tracking-[0.08em] text-white/60">
                    {current.subtitle}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Project Details */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-light text-[var(--color-text-muted)] tabular-nums">
                <span>{current.index} / 0{total}</span>
                <span aria-hidden="true">·</span>
                <span>{current.subtitle}</span>
              </div>

              <h3 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
                {current.title}
              </h3>

              <p className="mt-4 text-[15px] leading-[1.7] text-[var(--color-text-secondary)]">
                {current.description}
              </p>

              {/* Clean unboxed metadata separator line */}
              <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-light text-xs text-white/75">
                {current.stack.map((tech, i) => (
                  <span key={tech} className="inline-flex items-center gap-2.5">
                    {i > 0 && <span className="text-white/30" aria-hidden="true">·</span>}
                    <span>{tech}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                {current.demoUrl.startsWith('http') ? (
                  <a
                    href={current.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform duration-150 hover:scale-[1.02]"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : !current.repoUrl.startsWith('http') ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedNotice('This project is currently in progress — coming soon.')
                    }
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                ) : null}

                {current.repoUrl.startsWith('http') ? (
                  <a
                    href={current.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      current.demoUrl.startsWith('http')
                        ? 'inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white/90 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.09]'
                        : 'inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform duration-150 hover:scale-[1.02]'
                    }
                  >
                    <Code2 className="h-4 w-4" />
                    <span>Source Code</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedNotice('Source code will be shared here once the project launches.')
                    }
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white/90 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.09] cursor-pointer"
                  >
                    <Code2 className="h-4 w-4" />
                    <span>Source Code</span>
                  </button>
                )}
              </div>

              {selectedNotice && (
                <p className="font-mono-light text-xs text-[#ffa979]">
                  {selectedNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Carousel Controls & Slide Selector */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {PLACEHOLDER_PROJECTS.map((proj, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setSelectedNotice(null);
                }}
                aria-label={`Show project ${proj.index}: ${proj.title}`}
                aria-current={active ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active ? 'w-9 bg-white' : 'w-2.5 bg-white/25 hover:bg-white/50'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous project"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/85 transition-colors hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next project"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/85 transition-colors hover:border-white/35 hover:bg-white/[0.12] cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProjectsCarousel;
