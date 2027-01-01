import React from 'react';

interface SkillLogoArtworkProps {
  iconKey: string;
  badgeTag?: string;
}

/**
 * Full-color vector brand artwork rendered inside a 0..100 SVG coordinate space.
 * Designed to be die-cut directly into logo-shaped vinyl stickers (no pill enclosure).
 */
export function SkillLogoArtwork({ iconKey, badgeTag }: SkillLogoArtworkProps) {
  switch (iconKey) {
    case 'python':
      return (
        <g>
          <path
            d="M49.6 8C28.4 8 29.7 17.2 29.7 17.2V26.8H50.3V29.7H21.6C21.6 29.7 8 28.2 8 49.7C8 71.2 20 70.4 20 70.4H27.1V60.2C27.1 60.2 26.7 48.2 38.9 48.2H59.4C59.4 48.2 70.8 48.4 70.8 37.2V18.7C70.8 18.7 72.5 8 49.6 8ZM38.3 14.3C40.4 14.3 42.1 16 42.1 18.1C42.1 20.2 40.4 21.9 38.3 21.9C36.2 21.9 34.5 20.2 34.5 18.1C34.5 16 36.2 14.3 38.3 14.3Z"
            fill="#3776AB"
          />
          <path
            d="M50.4 92C71.6 92 70.3 82.8 70.3 82.8V73.2H49.7V70.3H78.4C78.4 70.3 92 71.8 92 50.3C92 28.8 80 29.6 80 29.6H72.9V39.8C72.9 39.8 73.3 51.8 61.1 51.8H40.6C40.6 51.8 29.2 51.6 29.2 62.8V81.3C29.2 81.3 27.5 92 50.4 92ZM61.7 85.7C59.6 85.7 57.9 84 57.9 81.9C57.9 79.8 59.6 78.1 61.7 78.1C63.8 78.1 65.5 79.8 65.5 81.9C65.5 84 63.8 85.7 61.7 85.7Z"
            fill="#FFD43B"
          />
        </g>
      );

    case 'react':
      return (
        <g>
          <circle cx="50" cy="50" r="42" fill="#1E232A" />
          <circle cx="50" cy="50" r="6.8" fill="#61DAFB" />
          <ellipse cx="50" cy="50" rx="31" ry="12.2" fill="none" stroke="#61DAFB" strokeWidth="4.2" />
          <ellipse
            cx="50"
            cy="50"
            rx="31"
            ry="12.2"
            transform="rotate(60 50 50)"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="4.2"
          />
          <ellipse
            cx="50"
            cy="50"
            rx="31"
            ry="12.2"
            transform="rotate(120 50 50)"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="4.2"
          />
        </g>
      );

    case 'react-native':
      return (
        <g>
          <rect x="20" y="7" width="60" height="86" rx="13" fill="#1E1B4B" />
          <rect x="25" y="15" width="50" height="66" rx="6" fill="#0F172A" />
          <circle cx="50" cy="48" r="5" fill="#38BDF8" />
          <ellipse cx="50" cy="48" rx="20" ry="8" fill="none" stroke="#38BDF8" strokeWidth="3.2" />
          <ellipse
            cx="50"
            cy="48"
            rx="20"
            ry="8"
            transform="rotate(60 50 48)"
            fill="none"
            stroke="#818CF8"
            strokeWidth="3.2"
          />
          <ellipse
            cx="50"
            cy="48"
            rx="20"
            ry="8"
            transform="rotate(120 50 48)"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.2"
          />
          <rect x="42" y="85" width="16" height="3.2" rx="1.6" fill="#94A3B8" />
        </g>
      );

    case 'html':
      return (
        <g>
          <path d="M13 10L19.8 81.5L50 90L80.2 81.5L87 10H13Z" fill="#E34F26" />
          <path d="M50 16.5V83.6L74.5 76.7L79.8 16.5H50Z" fill="#EF652A" />
          <path
            d="M50 37.5H33.5L32.4 25.5H50V16.5H23.2L26.2 48.2H50V37.5ZM50 64.5L38.2 61.3L37.4 52.8H28.3L29.8 69.2L50 74.8V64.5Z"
            fill="#EBEBEB"
          />
          <path
            d="M50 37.5V48.2H63.5L62.1 61.3L50 64.5V74.8L70.2 69.2L73.6 37.5H50ZM50 16.5V25.5H74.8L75.7 16.5H50Z"
            fill="#FFFFFF"
          />
        </g>
      );

    case 'css':
      return (
        <g>
          <path d="M13 10L19.8 81.5L50 90L80.2 81.5L87 10H13Z" fill="#1572B6" />
          <path d="M50 16.5V83.6L74.5 76.7L79.8 16.5H50Z" fill="#33A9DC" />
          <path
            d="M50 37.5H27.2L28.1 47.6H50V37.5ZM50 16.5H25.2L26.1 26.2H50V16.5ZM50 64.3L38.3 61.2L37.5 52.8H28.5L29.9 69.2L50 74.8V64.3Z"
            fill="#EBEBEB"
          />
          <path
            d="M50 16.5V26.2H64.5L63.5 37.5H50V47.6H62.6L61.3 61.2L50 64.3V74.8L70.1 69.2L74.8 16.5H50Z"
            fill="#FFFFFF"
          />
        </g>
      );

    case 'angular':
      return (
        <g>
          <path d="M50 8L12 21.5L17.8 72L50 92L82.2 72L88 21.5L50 8Z" fill="#DD0031" />
          <path d="M50 8V92L82.2 72L88 21.5L50 8Z" fill="#C3002F" />
          <path
            d="M50 19L26.5 71.5H35.5L40.3 59.5H59.7L64.5 71.5H73.5L50 19ZM56.3 51.8H43.7L50 36.2L56.3 51.8Z"
            fill="#FFFFFF"
          />
        </g>
      );

    case 'javascript':
      return (
        <g>
          <rect x="10" y="10" width="80" height="80" rx="12" fill="#F7DF1E" />
          <text
            x="82"
            y="78"
            textAnchor="end"
            fill="#141418"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontWeight="800"
            fontSize="44"
            letterSpacing="-2"
          >
            JS
          </text>
        </g>
      );

    case 'typescript':
      return (
        <g>
          <rect x="10" y="10" width="80" height="80" rx="12" fill="#3178C6" />
          <text
            x="82"
            y="78"
            textAnchor="end"
            fill="#FFFFFF"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontWeight="800"
            fontSize="44"
            letterSpacing="-2"
          >
            TS
          </text>
        </g>
      );

    case 'git':
      return (
        <g>
          <rect
            x="20"
            y="20"
            width="60"
            height="60"
            rx="10"
            transform="rotate(45 50 50)"
            fill="#F05032"
          />
          <path
            d="M42 22L54 34M48 28V67M54 34L66 46"
            stroke="#FFFFFF"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="48" cy="34" r="6.5" fill="#FFFFFF" />
          <circle cx="48" cy="67" r="6.5" fill="#FFFFFF" />
          <circle cx="66" cy="46" r="6.5" fill="#FFFFFF" />
        </g>
      );

    case 'github':
      return (
        <g>
          <circle cx="50" cy="50" r="42" fill="#181717" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M50 18C32.3 18 18 32.5 18 50.4C18 64.7 27.2 76.8 39.9 81.1C41.5 81.4 42.1 80.4 42.1 79.6C42.1 78.8 42.1 76.3 42.1 73.6C33.2 75.6 31.3 69.8 31.3 69.8C29.8 66.1 27.7 65.1 27.7 65.1C24.8 63.1 27.9 63.1 27.9 63.1C31.1 63.3 32.8 66.4 32.8 66.4C35.7 71.4 40.3 70 42.2 69.1C42.5 67 43.3 65.6 44.2 64.8C37.1 64 29.6 61.2 29.6 48.7C29.6 45.1 30.9 42.2 32.9 39.9C32.6 39.1 31.5 35.8 33.2 31.3C33.2 31.3 35.9 30.4 42 34.6C44.6 33.9 47.3 33.5 50 33.5C52.7 33.5 55.4 33.9 58 34.6C64.1 30.4 66.8 31.3 66.8 31.3C68.5 35.8 67.4 39.1 67.1 39.9C69.1 42.2 70.4 45.1 70.4 48.7C70.4 61.2 62.9 63.9 55.8 64.7C56.9 65.7 57.9 67.7 57.9 70.7C57.9 75.1 57.9 78.6 57.9 79.6C57.9 80.5 58.5 81.5 60.1 81.1C72.8 76.8 82 64.7 82 50.4C82 32.5 67.7 18 50 18Z"
            fill="#FFFFFF"
          />
        </g>
      );

    case 'langgraph':
      return (
        <g>
          <path d="M50 8L86 29V71L50 92L14 71V29L50 8Z" fill="#133A3A" />
          <path
            d="M31 50L65 33M31 50L65 67M65 33V67"
            stroke="#5EEAD4"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx="31" cy="50" r="9" fill="#2DD4BF" />
          <circle cx="65" cy="33" r="9" fill="#38BDF8" />
          <circle cx="65" cy="67" r="9" fill="#A7F3D0" />
        </g>
      );

    case 'pytorch':
      return (
        <g>
          <path
            d="M72.6 31.4C85.1 43.9 85.1 64.1 72.6 76.6C60.1 89.1 39.9 89.1 27.4 76.6C14.9 64.1 14.9 43.9 27.4 31.4L49.2 9.6L57.5 17.9L35.7 39.7C27.8 47.6 27.8 60.4 35.7 68.3C43.6 76.2 56.4 76.2 64.3 68.3C72.2 60.4 72.2 47.6 64.3 39.7L72.6 31.4Z"
            fill="#EE4C2C"
          />
          <circle cx="64.5" cy="23.5" r="6.5" fill="#EE4C2C" />
        </g>
      );

    case 'keras':
      return (
        <g>
          <rect x="10" y="10" width="80" height="80" rx="12" fill="#D00000" />
          <path
            d="M32 25V75M68 25L40 50L68 75"
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      );

    case 'tensorflow':
      return (
        <g>
          <path d="M50 10L14 30.5V48L39 34V82L50 88.5V35.5L64 43.5V58L75 51.5V37L86 30.5L50 10Z" fill="#FF6F00" />
          <path d="M50 10V35.5L64 43.5V58L75 51.5V37L86 30.5L50 10Z" fill="#FFA800" />
          <path d="M50 35.5V88.5L39 82V34L50 35.5Z" fill="#E65100" />
        </g>
      );

    case 'huggingface':
      return (
        <g>
          {/* Smiling yellow face */}
          <circle cx="50" cy="48" r="35" fill="#FFD21E" />
          {/* Rosy cheeks */}
          <ellipse cx="30" cy="52" rx="6.5" ry="4.5" fill="#FF9D00" opacity="0.7" />
          <ellipse cx="70" cy="52" rx="6.5" ry="4.5" fill="#FF9D00" opacity="0.7" />
          {/* Happy eyes */}
          <path d="M33 41C35.5 36.5 40.5 36.5 43 41" stroke="#1F1A14" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M57 41C59.5 36.5 64.5 36.5 67 41" stroke="#1F1A14" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          {/* Smile */}
          <path d="M36 53C40 62 60 62 64 53" stroke="#1F1A14" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          {/* Hugging hands */}
          <path
            d="M17 59C17 52 24 51 27 57L32 66C34 71 29 76 24 75L18 71C15 68 15 63 17 59Z"
            fill="#FFAB00"
            stroke="#1F1A14"
            strokeWidth="2.8"
          />
          <path
            d="M83 59C83 52 76 51 73 57L68 66C66 71 71 76 76 75L82 71C85 68 85 63 83 59Z"
            fill="#FFAB00"
            stroke="#1F1A14"
            strokeWidth="2.8"
          />
          {badgeTag && (
            <g>
              <rect x="24" y="74" width="52" height="17" rx="8.5" fill="#1F1A14" />
              <text
                x="50"
                y="86"
                textAnchor="middle"
                fill="#FFD21E"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="10"
                letterSpacing="0.5"
              >
                {badgeTag}
              </text>
            </g>
          )}
        </g>
      );

    case 'codecademy':
      return (
        <g>
          <rect x="10" y="10" width="80" height="80" rx="16" fill="#10162F" />
          {/* Iconic Codecademy [ ]_ mark */}
          <rect
            x="23"
            y="26"
            width="28"
            height="34"
            rx="2.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6.2"
          />
          <rect x="57" y="54" width="21" height="6.2" rx="1.8" fill="#FFFFFF" />
          {badgeTag && (
            <g>
              <rect x="18" y="72" width="64" height="17" rx="8.5" fill="#3A10E5" />
              <text
                x="50"
                y="84"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="9.2"
                letterSpacing="0.4"
              >
                {badgeTag}
              </text>
            </g>
          )}
        </g>
      );

    case 'google':
      return (
        <g>
          <circle cx="50" cy="48" r="38" fill="#FFFFFF" />
          <path
            d="M74.4 48.6C74.4 46.8 74.2 45 73.9 43.3H50V53.3H63.7C63.1 56.5 61.3 59.3 58.5 61.1V67.6H66.9C71.8 63.1 74.4 56.5 74.4 48.6Z"
            fill="#4285F4"
          />
          <path
            d="M50 73.5C56.8 73.5 62.6 71.2 66.9 67.6L58.5 61.1C56.2 62.6 53.3 63.6 50 63.6C43.3 63.6 37.7 59.1 35.7 53H27.1V59.7C31.3 68 40 73.5 50 73.5Z"
            fill="#34A853"
          />
          <path
            d="M35.7 53C35.2 51.5 34.9 49.8 34.9 48C34.9 46.2 35.2 44.5 35.7 43V36.3H27.1C25.3 39.8 24.3 43.8 24.3 48C24.3 52.2 25.3 56.2 27.1 59.7L35.7 53Z"
            fill="#FBBC05"
          />
          <path
            d="M50 32.4C53.7 32.4 57 33.7 59.6 36.2L67 28.8C62.6 24.6 56.8 22.5 50 22.5C40 22.5 31.3 28 27.1 36.3L35.7 43C37.7 36.9 43.3 32.4 50 32.4Z"
            fill="#EA4335"
          />
          {badgeTag && (
            <g>
              <rect x="24" y="74" width="52" height="17" rx="8.5" fill="#18181B" />
              <text
                x="50"
                y="86"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="9.5"
                letterSpacing="0.5"
              >
                {badgeTag}
              </text>
            </g>
          )}
        </g>
      );

    case 'stanford':
      return (
        <g>
          {/* Classic Stanford Shield + Cardinal S + Redwood Tree */}
          <path d="M50 7L16 19V49C16 70 31 85 50 93C69 85 84 70 84 49V19L50 7Z" fill="#8C1515" />
          <path d="M50 13L22 23V48C22 65.5 34.5 78.5 50 85.5C65.5 78.5 78 65.5 78 48V23L50 13Z" fill="#B83A4B" opacity="0.24" />
          {/* Block S behind tree */}
          <text
            x="50"
            y="67"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, serif"
            fontWeight="800"
            fontSize="54"
          >
            S
          </text>
          {/* Iconic Redwood Tree in center */}
          <path
            d="M50 20L40 37H45L36 53H43L35 67H65L57 53H64L55 37H60L50 20Z"
            fill="#175E54"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="47" y="67" width="6" height="12" rx="1.5" fill="#5D3A1A" stroke="#FFFFFF" strokeWidth="1.5" />
          {badgeTag && (
            <g>
              <rect x="19" y="75" width="62" height="17" rx="8.5" fill="#181214" />
              <text
                x="50"
                y="87"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                fontWeight="800"
                fontSize="9.2"
                letterSpacing="0.4"
              >
                {badgeTag}
              </text>
            </g>
          )}
        </g>
      );

    default:
      return <circle cx="50" cy="50" r="38" fill="#6366F1" />;
  }
}

export default SkillLogoArtwork;
