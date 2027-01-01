import React, { useEffect, useId, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { SkillLogoArtwork } from './SkillIcons';

export interface ShinyStickerProps {
  label: string;
  subtitle?: string;
  iconKey: string;
  imageSrc?: string;
  badgeTag?: string;
  tilt?: number;
  isCertificate?: boolean;
  onClick?: () => void;
}

/**
 * Die-cut logo-shaped 3D vinyl sticker: no pill wrapper—the button IS the logo itself
 * with a cached single-pass SVG white vinyl die-cut contour, rising 3D cursor tilt,
 * and on-demand silhouette-masked glare/sheen that activates only on hover.
 */
export function ShinySticker({
  label,
  subtitle,
  iconKey,
  imageSrc,
  badgeTag,
  tilt = 0,
  isCertificate = false,
  onClick,
}: ShinyStickerProps) {
  const uid = useId().replace(/:/g, '');
  const sizePx = isCertificate ? 88 : 84;
  const [fxMounted, setFxMounted] = useState(false);

  const visualRef = useRef<HTMLDivElement>(null);
  const holoGradRef = useRef<SVGLinearGradientElement>(null);
  const glareGradRef = useRef<SVGRadialGradientElement>(null);
  const holoRectRef = useRef<SVGRectElement>(null);
  const glareRectRef = useRef<SVGRectElement>(null);
  const unmountTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
    if (visualRef.current) {
      visualRef.current.style.willChange = 'transform';
    }
    setFxMounted(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -18;
      const rotateY = ((x - centerX) / centerX) * 18;
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;

      if (visualRef.current) {
        visualRef.current.style.transform = `perspective(500px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateZ(0deg) translateY(-7px) scale(1.12)`;
      }

      if (glareGradRef.current) {
        glareGradRef.current.setAttribute('cx', `${glareX.toFixed(1)}%`);
        glareGradRef.current.setAttribute('cy', `${glareY.toFixed(1)}%`);
      }
      if (glareRectRef.current) {
        glareRectRef.current.style.opacity = '0.85';
      }
      if (holoGradRef.current) {
        holoGradRef.current.setAttribute(
          'gradientTransform',
          `rotate(${(25 + rotateY * 2.4).toFixed(1)} 0.5 0.5)`
        );
      }
      if (holoRectRef.current) {
        holoRectRef.current.style.opacity = '0.38';
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    if (visualRef.current) {
      visualRef.current.style.transform = `perspective(500px) rotateX(0deg) rotateY(0deg) rotateZ(${tilt}deg) translateY(0px) scale(1)`;
    }
    if (glareRectRef.current) {
      glareRectRef.current.style.opacity = '0';
    }
    if (holoRectRef.current) {
      holoRectRef.current.style.opacity = '0';
    }

    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
    }
    unmountTimerRef.current = window.setTimeout(() => {
      unmountTimerRef.current = null;
      if (visualRef.current) {
        visualRef.current.style.willChange = 'auto';
      }
      setFxMounted(false);
    }, 220);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={isCertificate ? `${label} certificate sticker` : `${label} skill sticker`}
      className="group relative inline-flex flex-col items-center gap-3 select-none cursor-pointer bg-transparent border-0 p-2 focus-visible:rounded-2xl"
    >
      {/* Logo-Shaped Die-Cut Vinyl Sticker Body */}
      <div
        ref={visualRef}
        data-sticker-body="true"
        className="relative flex items-center justify-center"
        style={{
          width: sizePx,
          height: sizePx,
          transition: 'transform 0.16s ease-out',
          transform: `perspective(500px) rotateX(0deg) rotateY(0deg) rotateZ(${tilt}deg) translateY(0px) scale(1)`,
        }}
      >
        <svg
          viewBox="0 0 100 100"
          className="block h-full w-full overflow-visible pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            {/* Single cached SVG die-cut white vinyl outline + soft drop shadow */}
            <filter
              id={`${uid}-diecut`}
              x="-30%"
              y="-25%"
              width="160%"
              height="175%"
              colorInterpolationFilters="sRGB"
            >
              <feMorphology in="SourceAlpha" operator="dilate" radius="2.8" result="dilated" />
              <feGaussianBlur in="dilated" stdDeviation="1.15" result="smooth" />
              <feComponentTransfer in="smooth" result="outlineMask">
                <feFuncA type="linear" slope="8" intercept="-2.4" />
              </feComponentTransfer>
              <feFlood floodColor="#ffffff" result="whiteFill" />
              <feComposite in="whiteFill" in2="outlineMask" operator="in" result="whiteBorder" />
              <feDropShadow
                in="whiteBorder"
                dx="0"
                dy="7"
                stdDeviation="5.5"
                floodColor="#000000"
                floodOpacity="0.58"
                result="borderedShadow"
              />
              <feMerge>
                <feMergeNode in="borderedShadow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Hover-only silhouette mask & glare/holo gradients (not computed while resting) */}
            {fxMounted && (
              <>
                <filter id={`${uid}-alpha`} colorInterpolationFilters="sRGB">
                  <feColorMatrix
                    type="matrix"
                    values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
                  />
                </filter>
                <mask id={`${uid}-mask`}>
                  <g filter={`url(#${uid}-alpha)`}>
                    <use href={`#${uid}-art`} />
                  </g>
                </mask>
                <linearGradient
                  ref={holoGradRef}
                  id={`${uid}-holo`}
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#78d7ff" stopOpacity="0.85" />
                  <stop offset="48%" stopColor="#ff96e1" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ffe464" stopOpacity="0.85" />
                </linearGradient>
                <radialGradient
                  ref={glareGradRef}
                  id={`${uid}-glare`}
                  cx="50%"
                  cy="50%"
                  r="58%"
                >
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="65%" stopColor="#ffffff" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </>
            )}
          </defs>

          {/* Static logo artwork with cached die-cut outline filter (never re-rasterized on hover) */}
          <g filter={`url(#${uid}-diecut)`}>
            <g id={`${uid}-art`}>
              {imageSrc ? (
                <image
                  href={imageSrc}
                  x="0"
                  y="0"
                  width="100"
                  height="100"
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <SkillLogoArtwork iconKey={iconKey} badgeTag={badgeTag} />
              )}
            </g>
          </g>

          {/* Holographic sheen & cursor glare mounted only while hovered */}
          {fxMounted && (
            <g mask={`url(#${uid}-mask)`}>
              <rect
                ref={holoRectRef}
                x="0"
                y="0"
                width="100"
                height="100"
                fill={`url(#${uid}-holo)`}
                style={{
                  opacity: 0,
                  mixBlendMode: 'color-dodge',
                  transition: 'opacity 0.2s ease',
                }}
              />
              <rect
                ref={glareRectRef}
                x="0"
                y="0"
                width="100"
                height="100"
                fill={`url(#${uid}-glare)`}
                style={{
                  opacity: 0,
                  mixBlendMode: 'overlay',
                  transition: 'opacity 0.2s ease',
                }}
              />
            </g>
          )}
        </svg>
      </div>

      {/* Quiet unboxed caption beneath the die-cut logo */}
      <span className="flex flex-col items-center text-center">
        <span
          className={`inline-flex items-center justify-center gap-1.5 font-mono-light text-xs sm:text-[13px] tracking-[0.03em] text-white/75 transition-colors duration-200 group-hover:text-white ${
            isCertificate ? 'max-w-[195px] whitespace-normal leading-snug' : 'whitespace-nowrap'
          }`}
        >
          <span>{label}</span>
          {isCertificate && (
            <ExternalLink className="h-3 w-3 shrink-0 opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          )}
        </span>
        {subtitle && (
          <span
            className={`mt-1 text-[11px] text-white/45 ${
              isCertificate ? 'max-w-[195px] whitespace-normal leading-snug' : 'whitespace-nowrap'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </button>
  );
}

export default ShinySticker;
