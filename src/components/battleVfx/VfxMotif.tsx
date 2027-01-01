import React, { useId } from 'react';
import { VfxShape } from '../../data/moveVfx';

interface VfxMotifProps {
  shape: VfxShape;
  primary: string;
  secondary: string;
  accent: string;
  size?: number;
}

const MistMotif: React.FC<{ primary: string; secondary: string; accent: string; size: number }> = ({
  primary,
  secondary,
  accent,
  size,
}) => {
  const uid = useId().replace(/:/g, '');
  const gBase = `mist-b-${uid}`;
  const gMid = `mist-m-${uid}`;
  const gWisp = `mist-w-${uid}`;
  return (
    <svg width={size * 1.85} height={size * 0.92} viewBox="0 0 96 48" className="overflow-visible">
      <defs>
        <radialGradient id={gBase} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={secondary} stopOpacity="0.68" />
          <stop offset="48%" stopColor={secondary} stopOpacity="0.3" />
          <stop offset="100%" stopColor={secondary} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gMid} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primary} stopOpacity="0.7" />
          <stop offset="52%" stopColor={primary} stopOpacity="0.32" />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gWisp} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.56" />
          <stop offset="45%" stopColor={accent} stopOpacity="0.22" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="48" cy="27" rx="44" ry="18" fill={`url(#${gBase})`} />
      <ellipse cx="32" cy="22" rx="28" ry="14" fill={`url(#${gMid})`} />
      <ellipse cx="64" cy="25" rx="27" ry="13" fill={`url(#${gMid})`} />
      <ellipse cx="46" cy="18" rx="25" ry="10" fill={`url(#${gWisp})`} />
      <ellipse cx="56" cy="31" rx="30" ry="10" fill={`url(#${gBase})`} />
    </svg>
  );
};

/** Crisp inline SVG motif per move shape (filter-free for fast multi-copy swarm/sky renders). */
export const VfxMotif: React.FC<VfxMotifProps> = ({
  shape,
  primary,
  secondary,
  accent,
  size = 44,
}) => {
  switch (shape) {
    case 'claw':
      return (
        <svg width={size * 1.4} height={size * 1.4} viewBox="0 0 64 64" className="overflow-visible">
          <path d="M8 52 Q28 28 56 8 Q34 32 14 56 Z" fill={primary} stroke={accent} strokeWidth="1.5" />
          <path d="M16 58 Q36 34 58 18 Q40 38 22 60 Z" fill={secondary} opacity="0.9" />
          <path d="M4 40 Q24 20 48 4 Q28 24 10 44 Z" fill={accent} opacity="0.9" />
        </svg>
      );
    case 'blade':
      return (
        <svg width={size * 1.6} height={size * 1.6} viewBox="0 0 72 72" className="overflow-visible">
          <path d="M2 62 Q32 30 70 6 Q46 40 16 68 Z" fill={secondary} opacity="0.35" />
          <path d="M4 60 Q32 32 68 8 Q44 38 14 66 Z" fill={primary} stroke={accent} strokeWidth="2" />
          <path d="M12 58 Q38 34 64 12" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'whip':
      return (
        <svg width={size * 1.5} height={size * 1.2} viewBox="0 0 80 56" className="overflow-visible">
          <path
            d="M4 44 Q24 8 44 30 T76 12"
            fill="none"
            stroke={secondary}
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M4 44 Q24 8 44 30 T76 12"
            fill="none"
            stroke={primary}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {[18, 36, 54, 68].map((x, i) => (
            <polygon
              key={x}
              points={`${x},${i % 2 ? 22 : 16} ${x + 4},${i % 2 ? 32 : 26} ${x - 4},${i % 2 ? 32 : 26}`}
              fill={accent}
            />
          ))}
        </svg>
      );
    case 'fist':
      return (
        <svg width={size * 1.2} height={size * 1.2} viewBox="0 0 56 56" className="overflow-visible">
          <circle cx="28" cy="28" r="22" fill={secondary} opacity="0.45" />
          <polygon
            points="28,4 34,18 50,18 37,28 42,44 28,35 14,44 19,28 6,18 22,18"
            fill={primary}
            stroke={accent}
            strokeWidth="2"
          />
          <circle cx="28" cy="28" r="8" fill={accent} />
        </svg>
      );
    case 'fireball':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className="overflow-visible">
          <circle cx="24" cy="24" r="20" fill={secondary} opacity="0.3" />
          <circle cx="24" cy="25" r="15" fill={secondary} opacity="0.45" />
          <path
            d="M24 4 C34 14 42 20 38 32 C34 42 18 44 11 35 C5 26 10 14 18 14 C18 9 20 6 24 4 Z"
            fill={primary}
          />
          <circle cx="24" cy="27" r="9" fill={accent} />
        </svg>
      );
    case 'sun':
      return (
        <svg width={size * 1.7} height={size * 1.7} viewBox="0 0 80 80" className="overflow-visible">
          <circle cx="40" cy="40" r="37" fill={secondary} opacity="0.22" />
          <circle cx="40" cy="40" r="31" fill={primary} opacity="0.38" />
          <circle cx="40" cy="40" r="25" fill={primary} />
          <circle cx="40" cy="40" r="16" fill={accent} />
          <ellipse cx="40" cy="40" rx="34" ry="8" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.85" />
        </svg>
      );
    case 'bubble':
      return (
        <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="14" fill={primary} fillOpacity="0.45" stroke={secondary} strokeWidth="2" />
          <circle cx="13" cy="12" r="4" fill={accent} opacity="0.9" />
        </svg>
      );
    case 'fish':
      return (
        <svg width={size * 0.95} height={size * 0.65} viewBox="0 0 48 30" className="overflow-visible">
          <polygon points="4,15 16,6 16,24" fill={secondary} />
          <ellipse cx="28" cy="15" rx="15" ry="9" fill={primary} stroke={accent} strokeWidth="1.5" />
          <circle cx="35" cy="13" r="2.2" fill="#0f172a" />
          <circle cx="36" cy="12" r="0.9" fill={accent} />
        </svg>
      );
    case 'icicle':
      return (
        <svg width={size * 1.25} height={size * 0.7} viewBox="0 0 64 32" className="overflow-visible">
          <polygon points="0,16 24,3 64,16 24,29" fill={secondary} opacity="0.32" />
          <polygon points="2,16 24,5 62,16 24,27" fill={primary} stroke={accent} strokeWidth="1.8" />
          <line x1="16" y1="16" x2="54" y2="16" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'crescent':
      return (
        <svg width={size * 1.25} height={size * 1.25} viewBox="0 0 56 56" className="overflow-visible">
          <path d="M36 6 A24 24 0 1 0 36 50 A17 19 0 1 1 36 6 Z" fill={secondary} opacity="0.3" transform="scale(1.06) translate(-1.5 -1.5)" />
          <path d="M36 6 A24 24 0 1 0 36 50 A17 19 0 1 1 36 6 Z" fill={primary} stroke={accent} strokeWidth="1.8" />
        </svg>
      );
    case 'bolt':
      return (
        <svg width={size * 0.9} height={size * 1.3} viewBox="0 0 40 64" className="overflow-visible">
          <polygon points="24,2 4,34 19,34 12,62 36,26 21,26" fill="none" stroke={secondary} strokeWidth="7" strokeLinejoin="round" opacity="0.4" />
          <polygon points="24,2 4,34 19,34 12,62 36,26 21,26" fill={primary} stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'crystal':
      return (
        <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 40 40" className="overflow-visible">
          <polygon points="20,0 36,20 20,40 4,20" fill={secondary} opacity="0.32" />
          <polygon points="20,2 34,20 20,38 6,20" fill={primary} stroke={accent} strokeWidth="2" />
          <polygon points="20,8 28,20 20,32 12,20" fill={accent} opacity="0.6" />
        </svg>
      );
    case 'windring':
      return (
        <svg width={size * 1.15} height={size * 0.85} viewBox="0 0 56 40" className="overflow-visible">
          <ellipse cx="28" cy="20" rx="22" ry="11" fill="none" stroke={secondary} strokeWidth="8" opacity="0.3" />
          <ellipse cx="28" cy="20" rx="22" ry="11" fill="none" stroke={primary} strokeWidth="5" />
          <ellipse cx="28" cy="20" rx="14" ry="6" fill="none" stroke={accent} strokeWidth="2.5" />
        </svg>
      );
    case 'feather':
      return (
        <svg width={size * 0.95} height={size * 0.65} viewBox="0 0 48 28" className="overflow-visible">
          <path d="M2,18 Q18,2 46,10 Q24,26 2,18 Z" fill={primary} stroke={accent} strokeWidth="1.5" />
          <line x1="6" y1="17" x2="40" y2="11" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case 'rock':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className="overflow-visible">
          <polygon
            points="10,36 4,20 18,6 38,10 44,28 30,42"
            fill={secondary}
            stroke={primary}
            strokeWidth="2.5"
          />
          <polygon points="18,12 32,14 34,26 20,28 12,20" fill={primary} />
          <line x1="16" y1="18" x2="30" y2="22" stroke={accent} strokeWidth="1.5" opacity="0.8" />
        </svg>
      );
    case 'missile':
      return (
        <svg width={size * 1.4} height={size * 0.72} viewBox="0 0 72 32" className="overflow-visible">
          <polygon points="0,16 14,9 14,23" fill={accent} opacity="0.7" />
          <polygon points="8,16 18,12 18,20" fill={primary} />
          <rect x="18" y="9" width="32" height="14" rx="4" fill={secondary} stroke="#334155" strokeWidth="1.5" />
          <polygon points="50,9 70,16 50,23" fill={primary} />
          <polygon points="20,9 12,2 28,9" fill={primary} />
          <polygon points="20,23 12,30 28,23" fill={primary} />
        </svg>
      );
    case 'bullet':
      return (
        <svg width={size * 0.9} height={size * 0.45} viewBox="0 0 44 18" className="overflow-visible">
          <line x1="0" y1="9" x2="22" y2="9" stroke={accent} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <rect x="18" y="4" width="16" height="10" rx="2" fill={secondary} />
          <polygon points="34,4 44,9 34,14" fill={primary} />
        </svg>
      );
    case 'shotgun':
      return (
        <svg width={size * 1.4} height={size} viewBox="0 0 64 44" className="overflow-visible">
          <polygon points="4,22 60,4 52,22 60,40" fill={primary} opacity="0.75" />
          <polygon points="8,22 50,12 44,22 50,32" fill={accent} />
          <circle cx="48" cy="22" r="9" fill={secondary} opacity="0.6" />
        </svg>
      );
    case 'lance':
      return (
        <svg width={size * 1.6} height={size * 0.65} viewBox="0 0 88 28" className="overflow-visible">
          <line x1="2" y1="14" x2="66" y2="14" stroke={secondary} strokeWidth="6" strokeLinecap="round" />
          <polygon points="42,2 88,14 42,26 52,14" fill={primary} opacity="0.32" />
          <polygon points="44,4 86,14 44,24 54,14" fill={primary} stroke={accent} strokeWidth="2" />
          <line x1="8" y1="14" x2="78" y2="14" stroke={accent} strokeWidth="2.2" />
        </svg>
      );
    case 'bat':
      return (
        <svg width={size * 1.1} height={size * 0.72} viewBox="0 0 56 32" className="overflow-visible">
          <path
            d="M28 18 C20 6 8 4 2 14 C10 14 14 18 14 24 C20 18 24 22 28 24 C32 22 36 18 42 24 C42 18 46 14 54 14 C48 4 36 6 28 18 Z"
            fill={secondary}
            stroke={primary}
            strokeWidth="1.8"
          />
          <circle cx="25" cy="17" r="1.8" fill={accent} />
          <circle cx="31" cy="17" r="1.8" fill={accent} />
        </svg>
      );
    case 'curse':
      return (
        <svg width={size * 1.3} height={size * 1.3} viewBox="0 0 64 64" className="overflow-visible">
          <circle cx="32" cy="32" r="24" fill="none" stroke={primary} strokeWidth="4" strokeDasharray="10 6" />
          <polygon points="32,8 50,48 12,24 52,24 14,48" fill="none" stroke={accent} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="8" fill={secondary} opacity="0.85" />
        </svg>
      );
    case 'portal':
      return (
        <svg width={size * 1.7} height={size * 1.7} viewBox="0 0 84 84" className="overflow-visible">
          <circle cx="42" cy="42" r="36" fill={secondary} opacity="0.28" />
          <circle cx="42" cy="42" r="28" fill="none" stroke={primary} strokeWidth="6" />
          <circle cx="42" cy="42" r="20" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="8 6" />
          <line x1="42" y1="8" x2="42" y2="76" stroke={accent} strokeWidth="2.5" />
          <line x1="8" y1="42" x2="76" y2="42" stroke={accent} strokeWidth="2.5" />
          <circle cx="42" cy="42" r="9" fill="#ffffff" />
        </svg>
      );
    case 'spheres':
      return (
        <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 36 36" className="overflow-visible">
          <circle cx="18" cy="18" r="15" fill={secondary} opacity="0.3" />
          <circle cx="18" cy="18" r="9" fill={primary} stroke={accent} strokeWidth="2" />
          <circle cx="15" cy="14" r="3" fill="#ffffff" />
        </svg>
      );
    case 'vortex':
    case 'spiral':
      return (
        <svg width={size * 1.6} height={size * 1.6} viewBox="0 0 80 80" className="overflow-visible">
          <circle cx="40" cy="40" r="34" fill="none" stroke={secondary} strokeWidth="6" strokeDasharray="24 12" />
          <circle cx="40" cy="40" r="24" fill="none" stroke={primary} strokeWidth="5" strokeDasharray="18 9" />
          <circle cx="40" cy="40" r="14" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="12 6" />
          <circle cx="40" cy="40" r="7" fill="#ffffff" opacity="0.9" />
        </svg>
      );
    case 'clock':
      return (
        <svg width={size * 1.7} height={size * 1.7} viewBox="0 0 84 84" className="overflow-visible">
          <circle cx="42" cy="42" r="35" fill={secondary} fillOpacity="0.45" stroke={primary} strokeWidth="4" />
          <circle cx="42" cy="42" r="26" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="4 6" />
          <line x1="42" y1="42" x2="42" y2="18" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="42" y1="42" x2="62" y2="48" stroke={primary} strokeWidth="3" strokeLinecap="round" />
          <line x1="12" y1="12" x2="72" y2="72" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
          <circle cx="42" cy="42" r="4.5" fill="#ffffff" />
        </svg>
      );
    case 'cross':
      return (
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 28 28" className="overflow-visible">
          <path d="M11 3 H17 V11 H25 V17 H17 V25 H11 V17 H3 V11 H11 Z" fill={primary} stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case 'shield':
      return (
        <svg width={size * 2.1} height={size * 2.1} viewBox="0 0 96 96" className="overflow-visible">
          <polygon
            points="48,6 84,26 84,70 48,90 12,70 12,26"
            fill={secondary}
            fillOpacity="0.22"
            stroke={primary}
            strokeWidth="4"
          />
          <polygon
            points="48,18 72,32 72,64 48,78 24,64 24,32"
            fill="none"
            stroke={accent}
            strokeWidth="2"
            strokeDasharray="10 6"
          />
        </svg>
      );
    case 'web':
      return (
        <svg width={size * 1.15} height={size * 1.15} viewBox="0 0 64 64" className="overflow-visible">
          <g fill="none" stroke={primary} strokeWidth="2.2" strokeLinecap="round">
            <line x1="32" y1="6" x2="32" y2="58" />
            <line x1="6" y1="32" x2="58" y2="32" />
            <line x1="13" y1="13" x2="51" y2="51" />
            <line x1="51" y1="13" x2="13" y2="51" />
          </g>
          <polygon
            points="32,10 47,17 54,32 47,47 32,54 17,47 10,32 17,17"
            fill="none"
            stroke={accent}
            strokeWidth="2"
            opacity="0.92"
          />
          <polygon
            points="32,20 40,24 44,32 40,40 32,44 24,40 20,32 24,24"
            fill="none"
            stroke={primary}
            strokeWidth="1.8"
          />
          <circle cx="32" cy="32" r="3" fill={accent} />
        </svg>
      );
    case 'note':
      return (
        <svg width={size * 1.05} height={size * 1.15} viewBox="0 0 56 60" className="overflow-visible">
          <path
            d="M22 44 V14 L46 8 V38"
            fill="none"
            stroke={accent}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="22,14 46,8 46,16 22,22" fill={primary} stroke={accent} strokeWidth="1.2" />
          <ellipse cx="16" cy="45" rx="8" ry="6" transform="rotate(-18 16 45)" fill={primary} stroke={accent} strokeWidth="1.8" />
          <ellipse cx="40" cy="39" rx="8" ry="6" transform="rotate(-18 40 39)" fill={secondary} stroke={accent} strokeWidth="1.8" />
        </svg>
      );
    case 'mist':
      return <MistMotif primary={primary} secondary={secondary} accent={accent} size={size} />;
    case 'drill':
      return (
        <svg width={size * 1.55} height={size * 0.8} viewBox="0 0 84 42" className="overflow-visible">
          <rect x="4" y="10" width="14" height="22" rx="3" fill={secondary} stroke={accent} strokeWidth="1.6" />
          <polygon points="18,6 80,21 18,36" fill={primary} stroke={accent} strokeWidth="1.8" />
          <path d="M24,8 L32,33 M36,11 L44,30 M48,14 L55,27 M60,17 L65,25" stroke={secondary} strokeWidth="4" strokeLinecap="round" />
          <path d="M26,9 L34,32 M39,12 L46,29 M52,15 L57,26" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case 'shuriken':
      return (
        <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 56 56" className="overflow-visible">
          <path
            d="M28 2 L35 21 L54 28 L35 35 L28 54 L21 35 L2 28 L21 21 Z"
            fill={primary}
            stroke={accent}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <polygon points="28,2 35,21 28,28 21,21" fill={secondary} opacity="0.45" />
          <polygon points="28,54 21,35 28,28 35,35" fill={secondary} opacity="0.45" />
          <circle cx="28" cy="28" r="5.5" fill="#0f172a" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'jaw':
      return (
        <svg width={size * 1.35} height={size * 1.2} viewBox="0 0 72 64" className="overflow-visible">
          <ellipse cx="36" cy="32" rx="28" ry="12" fill={secondary} opacity="0.45" />
          <path d="M8 24 Q36 2 64 24 Q36 16 8 24 Z" fill={primary} stroke={accent} strokeWidth="1.6" />
          <polygon points="15,21 20,33 25,19" fill={accent} stroke={secondary} strokeWidth="1" />
          <polygon points="27,18 32,30 37,18" fill={accent} stroke={secondary} strokeWidth="1" />
          <polygon points="35,18 40,30 45,18" fill={accent} stroke={secondary} strokeWidth="1" />
          <polygon points="47,19 52,33 57,21" fill={accent} stroke={secondary} strokeWidth="1" />
          <path d="M8 40 Q36 62 64 40 Q36 48 8 40 Z" fill={primary} stroke={accent} strokeWidth="1.6" />
          <polygon points="16,43 21,31 26,45" fill={accent} stroke={secondary} strokeWidth="1" />
          <polygon points="28,46 33,34 38,46" fill={accent} stroke={secondary} strokeWidth="1" />
          <polygon points="34,46 39,34 44,46" fill={accent} stroke={secondary} strokeWidth="1" />
          <polygon points="46,45 51,31 56,43" fill={accent} stroke={secondary} strokeWidth="1" />
        </svg>
      );
    case 'bug':
      return (
        <svg width={size * 1.05} height={size * 0.85} viewBox="0 0 56 44" className="overflow-visible">
          <path d="M18 14 L10 8 M26 12 L24 4 M34 14 L40 7 M18 30 L10 36 M26 32 L24 40 M34 30 L40 37" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 19 Q50 11 54 12 M44 25 Q50 33 54 32" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="26" cy="22" rx="16" ry="10" fill={secondary} stroke={primary} strokeWidth="1.8" />
          <line x1="11" y1="22" x2="36" y2="22" stroke={primary} strokeWidth="1.6" />
          <circle cx="42" cy="22" r="5" fill={primary} stroke={accent} strokeWidth="1.2" />
          <circle cx="44" cy="20" r="1.2" fill={accent} />
          <circle cx="44" cy="24" r="1.2" fill={accent} />
        </svg>
      );
    case 'gear':
      return (
        <svg width={size * 1.05} height={size * 1.05} viewBox="0 0 56 56" className="overflow-visible">
          <polygon
            points="24,3 32,3 33,10 39,12 45,8 50,13 46,19 48,25 54,26 54,34 48,35 46,41 50,47 45,52 39,48 33,50 32,54 24,54 23,50 17,48 11,52 6,47 10,41 8,35 2,34 2,26 8,25 10,19 6,13 11,8 17,12 23,10"
            fill={primary}
            stroke={accent}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="28" r="12" fill={secondary} stroke={accent} strokeWidth="1.8" />
          <circle cx="28" cy="28" r="5.5" fill="#0f172a" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case 'data':
    default:
      return (
        <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 40 40" className="overflow-visible">
          <rect x="8" y="8" width="24" height="24" transform="rotate(45 20 20)" fill={primary} stroke={accent} strokeWidth="2" />
          <rect x="14" y="14" width="12" height="12" transform="rotate(45 20 20)" fill={accent} />
        </svg>
      );
  }
};
