import { useEffect, useState } from 'react';
import { Award, ExternalLink, X } from 'lucide-react';
import {
  CERTIFICATE_STICKERS,
  SKILL_STICKERS,
  type CertificateStickerItem,
} from '../data/portfolio';
import { ProjectsCarousel } from './ProjectsCarousel';
import { ShinySticker } from './ShinySticker';
import { StarsBackground } from './StarsBackground';

type ActiveTab = 'skills' | 'projects';

export function SkillsProjectsSection() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('skills');
  const [activeCert, setActiveCert] = useState<CertificateStickerItem | null>(null);
  const [activeSkillNote, setActiveSkillNote] = useState<string | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCert]);

  const isImageUrl = (url: string) => /\.(png|jpe?g|webp)(\?.*)?$/i.test(url);

  const handleCertificateClick = (cert: CertificateStickerItem) => {
    if (cert.url && cert.url.startsWith('http') && !isImageUrl(cert.url)) {
      const link = document.createElement('a');
      link.href = cert.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      return;
    }
    setActiveCert(cert);
  };

  return (
    <section
      id="skills"
      className="relative min-h-screen w-full overflow-hidden py-24 sm:py-32"
      aria-label="Skills and Projects"
    >
      {/* Multi-layer parallax Starry Sky Background */}
      <StarsBackground starColor="#f5f3ff" factor={32} speed={1} />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-10 lg:px-14">
        {/* Section Header + Two-Tab Segmented Switcher */}
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end mb-14 sm:mb-16">
          <div>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white [text-wrap:balance]">
              {activeTab === 'skills' ? 'Skills & Credentials' : 'Selected Projects'}
            </h2>
          </div>

          {/* Functional Segmented Tab Switcher (Skills | Projects) */}
          <div
            role="tablist"
            aria-label="Portfolio sections"
            className="inline-flex shrink-0 items-center gap-1 rounded-[14px] border border-white/14 bg-white/[0.05] p-1.5 backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'skills'}
              onClick={() => setActiveTab('skills')}
              className={`whitespace-nowrap shrink-0 rounded-[10px] px-5 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'skills'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Skills
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              onClick={() => setActiveTab('projects')}
              className={`whitespace-nowrap shrink-0 rounded-[10px] px-5 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Projects
            </button>
          </div>
        </div>

        {/* TAB 1: SKILLS STICKER BOARD + CERTIFICATES */}
        {activeTab === 'skills' ? (
          <div role="tabpanel" aria-label="Skills" className="space-y-14">
            {/* Core Technical Stickers */}
            <div>
              <div className="mb-7 flex items-center justify-between gap-4">
                <h3 className="font-mono-light text-xs tracking-[0.14em] text-white/60">
                  Technologies & Frameworks
                </h3>
                {activeSkillNote && (
                  <span className="font-mono-light text-xs text-[#78d7ff]">
                    {activeSkillNote}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-start justify-center sm:justify-start gap-x-7 gap-y-8 sm:gap-x-9 sm:gap-y-10 py-3">
                {SKILL_STICKERS.map((skill) => (
                  <ShinySticker
                    key={skill.id}
                    label={skill.label}
                    iconKey={skill.iconKey}
                    imageSrc={skill.imageSrc}
                    tilt={skill.tilt}
                    onClick={() => setActiveSkillNote(`Selected: ${skill.label}`)}
                  />
                ))}
              </div>
            </div>

            <div className="h-[1px] w-full bg-white/10" aria-hidden="true" />

            {/* Certificate Stickers: 2x Hugging Face + 1x Stanford University */}
            <div>
              <div className="mb-7 flex items-center justify-between gap-4">
                <h3 className="font-mono-light text-xs tracking-[0.14em] text-white/60">
                  Certificates & Institutions
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 items-start justify-items-center gap-x-6 gap-y-9 py-3">
                {CERTIFICATE_STICKERS.map((cert) => (
                  <ShinySticker
                    key={cert.id}
                    label={cert.title}
                    subtitle={cert.subtitle}
                    iconKey={cert.iconKey}
                    imageSrc={cert.imageSrc}
                    badgeTag={cert.badgeTag}
                    tilt={cert.tilt}
                    isCertificate
                    onClick={() => handleCertificateClick(cert)}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: PROJECTS CAROUSEL */
          <div role="tabpanel" aria-label="Projects">
            <ProjectsCarousel />
          </div>
        )}
      </div>

      {/* Certificate Modal (image preview for local certificates, or details modal when no link is attached yet) */}
      {activeCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={() => setActiveCert(null)}
        >
          <div
            className={`glass-panel relative w-full rounded-[var(--radius-panel)] p-6 sm:p-8 ${
              activeCert.url && isImageUrl(activeCert.url) ? 'max-w-3xl' : 'max-w-md'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveCert(null)}
              aria-label="Close certificate details"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white/70 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-10 text-[#ffa979]">
              <Award className="h-5 w-5 shrink-0" />
              <span className="font-mono-light text-xs tracking-[0.12em]">
                {activeCert.issuer}
              </span>
            </div>

            <h3 id="cert-modal-title" className="mt-3 pr-10 text-xl font-semibold text-white">
              {activeCert.title}
            </h3>

            {activeCert.credentialId && (
              <p className="mt-2 font-mono-light text-xs tracking-[0.06em] text-white/75">
                Credential ID:{' '}
                <span className="text-white select-all">{activeCert.credentialId}</span>
              </p>
            )}

            {activeCert.url && isImageUrl(activeCert.url) ? (
              <div className="mt-5 overflow-hidden rounded-xl border border-white/12 bg-black/40">
                <img
                  src={activeCert.url}
                  alt={`${activeCert.title} certificate`}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Verification link coming soon.
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              {activeCert.url && (
                <a
                  href={activeCert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.12]"
                >
                  Open full image
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                className="rounded-[var(--radius-control)] bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default SkillsProjectsSection;
