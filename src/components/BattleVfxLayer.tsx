import React from 'react';
import { MOVE_VFX, MoveVfxSpec, VfxShape } from '../data/moveVfx';
import { MoveVfxEvent } from '../types/game';

export interface ArenaAnchor {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BattleVfxLayerProps {
  events: MoveVfxEvent[];
  getAnchor: (side: 'player' | 'enemy') => ArenaAnchor;
}

/** Crisp inline SVG motif per move shape */
function VfxMotif({
  shape,
  primary,
  secondary,
  accent,
  size = 44,
}: {
  shape: VfxShape;
  primary: string;
  secondary: string;
  accent: string;
  size?: number;
}) {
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
          <path
            d="M4 60 Q32 32 68 8 Q44 38 14 66 Z"
            fill={primary}
            stroke={accent}
            strokeWidth="2"
            style={{ filter: `drop-shadow(0 0 8px ${primary})` }}
          />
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
          <circle cx="24" cy="24" r="18" fill={secondary} opacity="0.55" style={{ filter: `blur(3px)` }} />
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
          <circle cx="40" cy="40" r="36" fill={secondary} opacity="0.4" style={{ filter: `blur(6px)` }} />
          <circle cx="40" cy="40" r="26" fill={primary} style={{ filter: `drop-shadow(0 0 12px ${primary})` }} />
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
          <polygon
            points="2,16 24,5 62,16 24,27"
            fill={primary}
            stroke={accent}
            strokeWidth="1.8"
            style={{ filter: `drop-shadow(0 0 6px ${secondary})` }}
          />
          <line x1="16" y1="16" x2="54" y2="16" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case 'crescent':
      return (
        <svg width={size * 1.25} height={size * 1.25} viewBox="0 0 56 56" className="overflow-visible">
          <path
            d="M36 6 A24 24 0 1 0 36 50 A17 19 0 1 1 36 6 Z"
            fill={primary}
            stroke={accent}
            strokeWidth="1.8"
            style={{ filter: `drop-shadow(0 0 8px ${secondary})` }}
          />
        </svg>
      );
    case 'bolt':
      return (
        <svg width={size * 0.9} height={size * 1.3} viewBox="0 0 40 64" className="overflow-visible">
          <polygon
            points="24,2 4,34 19,34 12,62 36,26 21,26"
            fill={primary}
            stroke={accent}
            strokeWidth="2"
            style={{ filter: `drop-shadow(0 0 10px ${secondary})` }}
          />
        </svg>
      );
    case 'crystal':
      return (
        <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 40 40" className="overflow-visible">
          <polygon
            points="20,2 34,20 20,38 6,20"
            fill={primary}
            stroke={accent}
            strokeWidth="2"
            style={{ filter: `drop-shadow(0 0 6px ${secondary})` }}
          />
          <polygon points="20,8 28,20 20,32 12,20" fill={accent} opacity="0.6" />
        </svg>
      );
    case 'windring':
      return (
        <svg width={size * 1.15} height={size * 0.85} viewBox="0 0 56 40" className="overflow-visible">
          <ellipse
            cx="28"
            cy="20"
            rx="22"
            ry="11"
            fill="none"
            stroke={primary}
            strokeWidth="5"
            style={{ filter: `drop-shadow(0 0 6px ${secondary})` }}
          />
          <ellipse cx="28" cy="20" rx="14" ry="6" fill="none" stroke={accent} strokeWidth="2.5" />
        </svg>
      );
    case 'feather':
      return (
        <svg width={size * 0.95} height={size * 0.65} viewBox="0 0 48 28" className="overflow-visible">
          <path
            d="M2,18 Q18,2 46,10 Q24,26 2,18 Z"
            fill={primary}
            stroke={accent}
            strokeWidth="1.5"
            style={{ filter: `drop-shadow(0 0 6px ${secondary})` }}
          />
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
          <polygon points="0,16 14,9 14,23" fill={accent} style={{ filter: `blur(1px)` }} />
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
          <polygon
            points="44,4 86,14 44,24 54,14"
            fill={primary}
            stroke={accent}
            strokeWidth="2"
            style={{ filter: `drop-shadow(0 0 10px ${primary})` }}
          />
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
          <circle cx="18" cy="18" r="14" fill={secondary} opacity="0.5" style={{ filter: `blur(2px)` }} />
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
            style={{ filter: `drop-shadow(0 0 10px ${secondary})` }}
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
          <g fill="none" stroke={primary} strokeWidth="2.2" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 5px ${secondary})` }}>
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
          <g style={{ filter: `drop-shadow(0 0 7px ${primary})` }}>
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
          </g>
        </svg>
      );
    case 'mist':
      return (
        <svg width={size * 1.45} height={size * 0.95} viewBox="0 0 72 48" className="overflow-visible">
          <g style={{ filter: `blur(0.6px) drop-shadow(0 0 8px ${secondary})` }}>
            <circle cx="22" cy="28" r="14" fill={secondary} opacity="0.62" />
            <circle cx="38" cy="22" r="16" fill={primary} opacity="0.68" />
            <circle cx="52" cy="29" r="13" fill={secondary} opacity="0.58" />
            <ellipse cx="36" cy="31" rx="26" ry="11" fill={primary} opacity="0.52" />
            <path
              d="M14 27 Q26 16 38 22 T60 26"
              fill="none"
              stroke={accent}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>
        </svg>
      );
    case 'drill':
      return (
        <svg width={size * 1.55} height={size * 0.8} viewBox="0 0 84 42" className="overflow-visible">
          <g style={{ filter: `drop-shadow(0 0 8px ${primary})` }}>
            <rect x="4" y="10" width="14" height="22" rx="3" fill={secondary} stroke={accent} strokeWidth="1.6" />
            <polygon points="18,6 80,21 18,36" fill={primary} stroke={accent} strokeWidth="1.8" />
            <path d="M24,8 L32,33 M36,11 L44,30 M48,14 L55,27 M60,17 L65,25" stroke={secondary} strokeWidth="4" strokeLinecap="round" />
            <path d="M26,9 L34,32 M39,12 L46,29 M52,15 L57,26" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      );
    case 'shuriken':
      return (
        <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 56 56" className="overflow-visible">
          <g style={{ filter: `drop-shadow(0 0 7px ${primary})` }}>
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
          </g>
        </svg>
      );
    case 'jaw':
      return (
        <svg width={size * 1.35} height={size * 1.2} viewBox="0 0 72 64" className="overflow-visible">
          <g style={{ filter: `drop-shadow(0 0 9px ${primary})` }}>
            <ellipse cx="36" cy="32" rx="28" ry="12" fill={secondary} opacity="0.45" />
            {/* Upper jaw arc + fangs */}
            <path d="M8 24 Q36 2 64 24 Q36 16 8 24 Z" fill={primary} stroke={accent} strokeWidth="1.6" />
            <polygon points="15,21 20,33 25,19" fill={accent} stroke={secondary} strokeWidth="1" />
            <polygon points="27,18 32,30 37,18" fill={accent} stroke={secondary} strokeWidth="1" />
            <polygon points="35,18 40,30 45,18" fill={accent} stroke={secondary} strokeWidth="1" />
            <polygon points="47,19 52,33 57,21" fill={accent} stroke={secondary} strokeWidth="1" />
            {/* Lower jaw arc + fangs */}
            <path d="M8 40 Q36 62 64 40 Q36 48 8 40 Z" fill={primary} stroke={accent} strokeWidth="1.6" />
            <polygon points="16,43 21,31 26,45" fill={accent} stroke={secondary} strokeWidth="1" />
            <polygon points="28,46 33,34 38,46" fill={accent} stroke={secondary} strokeWidth="1" />
            <polygon points="34,46 39,34 44,46" fill={accent} stroke={secondary} strokeWidth="1" />
            <polygon points="46,45 51,31 56,43" fill={accent} stroke={secondary} strokeWidth="1" />
          </g>
        </svg>
      );
    case 'bug':
      return (
        <svg width={size * 1.05} height={size * 0.85} viewBox="0 0 56 44" className="overflow-visible">
          <g style={{ filter: `drop-shadow(0 0 5px ${secondary})` }}>
            {/* Legs */}
            <path d="M18 14 L10 8 M26 12 L24 4 M34 14 L40 7 M18 30 L10 36 M26 32 L24 40 M34 30 L40 37" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
            {/* Antennae */}
            <path d="M44 19 Q50 11 54 12 M44 25 Q50 33 54 32" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
            {/* Body & shell */}
            <ellipse cx="26" cy="22" rx="16" ry="10" fill={secondary} stroke={primary} strokeWidth="1.8" />
            <line x1="11" y1="22" x2="36" y2="22" stroke={primary} strokeWidth="1.6" />
            <circle cx="42" cy="22" r="5" fill={primary} stroke={accent} strokeWidth="1.2" />
            <circle cx="44" cy="20" r="1.2" fill={accent} />
            <circle cx="44" cy="24" r="1.2" fill={accent} />
          </g>
        </svg>
      );
    case 'gear':
      return (
        <svg width={size * 1.05} height={size * 1.05} viewBox="0 0 56 56" className="overflow-visible">
          <g style={{ filter: `drop-shadow(0 0 7px ${primary})` }}>
            <polygon
              points="24,3 32,3 33,10 39,12 45,8 50,13 46,19 48,25 54,26 54,34 48,35 46,41 50,47 45,52 39,48 33,50 32,54 24,54 23,50 17,48 11,52 6,47 10,41 8,35 2,34 2,26 8,25 10,19 6,13 11,8 17,12 23,10"
              fill={primary}
              stroke={accent}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="28" cy="28" r="12" fill={secondary} stroke={accent} strokeWidth="1.8" />
            <circle cx="28" cy="28" r="5.5" fill="#0f172a" stroke={accent} strokeWidth="1.5" />
          </g>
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
}

function ImpactBurst({
  x,
  y,
  spec,
  dur,
  delay,
  crit,
}: {
  x: number;
  y: number;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
  delay: number;
  crit: boolean;
}) {
  const sparkCount = crit ? 10 : 6;
  const radius = (crit ? 68 : 48) * spec.scale;
  return (
    <div className="pointer-events-none absolute" style={{ left: x, top: y }}>
      {/* Central flash pop */}
      <div
        className="absolute rounded-full"
        style={{
          width: 44 * spec.scale,
          height: 44 * spec.scale,
          background: `radial-gradient(circle, ${spec.accent} 0%, ${spec.primary} 48%, transparent 75%)`,
          animation: `vfx-impact-pop ${dur(280)} ease-out ${dur(delay)} both`,
        }}
      />
      {/* Shockwave ring */}
      <div
        className="absolute rounded-full border-2"
        style={{
          width: 42 * spec.scale,
          height: 42 * spec.scale,
          borderColor: crit ? '#fde047' : spec.primary,
          boxShadow: `0 0 12px ${spec.primary}`,
          ['--max-scale' as string]: crit ? 2.8 : 2.1,
          animation: `vfx-ring-expand ${dur(360)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(delay)} both`,
        }}
      />
      {/* Radial sparks */}
      {Array.from({ length: sparkCount }).map((_, i) => {
        const ang = (i / sparkCount) * Math.PI * 2 + (crit ? 0.25 : 0);
        const sx = Math.cos(ang) * radius;
        const sy = Math.sin(ang) * radius;
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: crit ? 8 : 6,
              height: crit ? 8 : 6,
              backgroundColor: i % 2 === 0 ? spec.accent : spec.primary,
              boxShadow: `0 0 8px ${spec.primary}`,
              ['--sx' as string]: `${sx}px`,
              ['--sy' as string]: `${sy}px`,
              animation: `vfx-spark-out ${dur(320)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(delay)} both`,
            }}
          />
        );
      })}
    </div>
  );
}

const CORRUPT_TEARS: ReadonlyArray<{
  y: number;
  w: number;
  h: number;
  dx: number;
  color: string;
  delay: number;
}> = [
  { y: -38, w: 68, h: 4, dx: -26, color: '#f43f5e', delay: 0 },
  { y: -20, w: 86, h: 3, dx: 24, color: '#22d3ee', delay: 20 },
  { y: -4, w: 94, h: 5, dx: -18, color: '#d946ef', delay: 10 },
  { y: 12, w: 72, h: 3, dx: 30, color: '#f8fafc', delay: 35 },
  { y: 26, w: 82, h: 4, dx: -22, color: '#22d3ee', delay: 15 },
  { y: 40, w: 58, h: 3, dx: 20, color: '#a855f7', delay: 40 },
  { y: -28, w: 10, h: 10, dx: 52, color: '#22d3ee', delay: 25 },
  { y: 22, w: 11, h: 11, dx: -54, color: '#f43f5e', delay: 30 },
];

function CorruptTearBurst({
  x,
  y,
  dur,
  delay,
}: {
  x: number;
  y: number;
  dur: (ms: number) => string;
  delay: number;
}) {
  return (
    <div
      className="pointer-events-none absolute"
      style={{ left: x, top: y }}
      aria-hidden="true"
    >
      {CORRUPT_TEARS.map((t, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: -t.w / 2,
            top: t.y - t.h / 2,
            width: t.w,
            height: t.h,
            backgroundColor: t.color,
            willChange: 'transform, opacity',
            ['--tear-dx' as string]: `${t.dx}px`,
            animation: `vfx-corrupt-tear-slice ${dur(280)} steps(4, end) ${dur(delay + t.delay)} both`,
          }}
        />
      ))}
    </div>
  );
}

function SingleVfxEffect({
  event,
  from,
  to,
}: {
  event: MoveVfxEvent;
  from: ArenaAnchor;
  to: ArenaAnchor;
}) {
  const baseSpec = MOVE_VFX[event.moveId];
  const spec = event.corrupted
    ? {
        ...baseSpec,
        primary: '#d946ef',
        secondary: '#7c3aed',
        accent: '#22d3ee',
        flashTint: baseSpec.flashTint ?? 'rgba(168, 85, 247, 0.14)',
      }
    : baseSpec;
  const spd = Math.max(1, event.speed);
  const dur = (ms: number) => `${Math.max(80, Math.round(ms / spd))}ms`;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const isSelf =
    event.kind === 'buff' || event.kind === 'heal' || event.kind === 'item_heal';

  const anchor = isSelf ? from : to;

  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Subtle full-stage flash for signature/mega moves & revive */}
      {spec.flashTint && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: spec.flashTint,
            animation: `vfx-flash-tint ${dur(spec.durationMs)} ease-out both`,
          }}
        />
      )}

      <div className={event.corrupted ? 'vfx-corrupted pointer-events-none absolute inset-0' : 'contents'}>

      {/* === SELF BUFF: POWER AURA === */}
      {spec.archetype === 'buff_aura' && (
        <div className="absolute" style={{ left: anchor.x, top: anchor.y }}>
          {/* Ground ring */}
          <div
            className="absolute rounded-full border-[3px]"
            style={{
              width: anchor.w * 0.9,
              height: anchor.h * 0.32,
              top: anchor.h * 0.38,
              borderColor: spec.primary,
              boxShadow: `0 0 18px ${spec.primary}`,
              ['--max-scale' as string]: 1.85,
              animation: `vfx-ring-expand ${dur(600)} ease-out both`,
            }}
          />
          {/* Rising energy flame pillars */}
          {[-34, -14, 0, 14, 34].map((offset, i) => (
            <div
              key={offset}
              className="absolute rounded-full"
              style={{
                left: offset,
                top: -anchor.h * 0.12,
                width: i === 2 ? 22 : 12,
                height: anchor.h * (i === 2 ? 1.15 : 0.88),
                background: `linear-gradient(to top, transparent, ${spec.primary}, ${spec.accent})`,
                filter: `drop-shadow(0 0 8px ${spec.primary})`,
                animation: `vfx-pillar-up ${dur(580)} ease-out ${dur(i * 40)} both`,
              }}
            />
          ))}
          {/* Upward chevron motes or themed motif (e.g. web, note) */}
          {[-26, 0, 26].map((offset, i) => (
            <div
              key={`m_${offset}`}
              className="absolute font-display font-bold text-lg"
              style={{
                left: offset,
                color: spec.accent,
                textShadow: `0 0 10px ${spec.primary}`,
                ['--drift' as string]: `${offset * 0.25}px`,
                animation: `vfx-rise-mote ${dur(620)} ease-out ${dur(60 + i * 70)} both`,
              }}
            >
              {spec.shape !== 'aura' ? (
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={28}
                />
              ) : (
                '▲'
              )}
            </div>
          ))}
        </div>
      )}

      {/* === SELF BUFF: SHIELD DOME === */}
      {spec.archetype === 'buff_shield' && (
        <div className="absolute" style={{ left: anchor.x, top: anchor.y }}>
          <div
            className="absolute"
            style={{
              animation: `vfx-shield-snap ${dur(spec.durationMs)} cubic-bezier(0.16, 1, 0.3, 1) both`,
            }}
          >
            <VfxMotif
              shape="shield"
              primary={spec.primary}
              secondary={spec.secondary}
              accent={spec.accent}
              size={Math.max(46, anchor.w * 0.56)}
            />
          </div>
          <div
            className="absolute rounded-full border-2"
            style={{
              width: anchor.w * 0.85,
              height: anchor.w * 0.85,
              borderColor: spec.secondary,
              ['--max-scale' as string]: 1.45,
              animation: `vfx-ring-expand ${dur(560)} ease-out ${dur(90)} both`,
            }}
          />
        </div>
      )}

      {/* === SELF BUFF: OVERCLOCK === */}
      {spec.archetype === 'buff_overclock' && (
        <div className="absolute" style={{ left: anchor.x, top: anchor.y }}>
          <div
            className="absolute rounded-full border-[3px] border-dashed"
            style={{
              width: anchor.w * 0.92,
              height: anchor.w * 0.92,
              borderColor: spec.primary,
              boxShadow: `0 0 14px ${spec.secondary}`,
              animation: `vfx-vortex-spin ${dur(spec.durationMs)} ease-out both`,
            }}
          />
          <div
            className="absolute rounded-full border-2"
            style={{
              width: anchor.w * 0.65,
              height: anchor.w * 0.65,
              borderColor: spec.secondary,
              ['--max-scale' as string]: 2.0,
              animation: `vfx-ring-expand ${dur(520)} ease-out ${dur(80)} both`,
            }}
          />
          {[-28, 28].map((offset, i) => (
            <div
              key={offset}
              className="absolute"
              style={{
                left: offset,
                top: 0,
                ['--drift' as string]: `${offset * 0.4}px`,
                animation: `vfx-rise-mote ${dur(560)} ease-out ${dur(i * 90)} both`,
              }}
            >
              <VfxMotif shape="bolt" primary={spec.primary} secondary={spec.secondary} accent={spec.accent} size={26} />
            </div>
          ))}
        </div>
      )}

      {/* === SELF HEAL / ITEM HEAL === */}
      {spec.archetype === 'heal_bloom' && (
        <div className="absolute" style={{ left: anchor.x, top: anchor.y }}>
          {/* Soft expanding halo */}
          <div
            className="absolute rounded-full"
            style={{
              width: anchor.w * 0.95,
              height: anchor.w * 0.95,
              background: `radial-gradient(circle, ${spec.primary}55 0%, ${spec.secondary}22 50%, transparent 72%)`,
              ['--max-scale' as string]: 1.65,
              animation: `vfx-ring-expand ${dur(spec.durationMs)} ease-out both`,
            }}
          />
          <div
            className="absolute rounded-full border-2"
            style={{
              width: anchor.w * 0.8,
              height: anchor.h * 0.28,
              top: anchor.h * 0.36,
              borderColor: spec.primary,
              boxShadow: `0 0 12px ${spec.primary}`,
              ['--max-scale' as string]: 1.75,
              animation: `vfx-ring-expand ${dur(620)} ease-out both`,
            }}
          />
          {/* Rising heal crosses / data motes */}
          {Array.from({ length: spec.count }).map((_, i) => {
            const spread = ((i / Math.max(1, spec.count - 1)) - 0.5) * anchor.w * 0.95;
            const drift = (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8);
            return (
              <div
                key={i}
                className="absolute"
                style={{
                  left: spread,
                  top: (i % 3) * 10,
                  ['--drift' as string]: `${drift}px`,
                  animation: `vfx-rise-mote ${dur(640)} ease-out ${dur(i * 55)} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={i % 2 === 0 ? spec.primary : spec.secondary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={28}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* === ATTACK: LUNGE SLASH === */}
      {spec.archetype === 'lunge_slash' && (
        <>
          {Array.from({ length: spec.count }).map((_, i) => {
            const rot = -40 + i * 32 - (spec.count - 1) * 12;
            const ox = (i - (spec.count - 1) / 2) * 14;
            const oy = (i - (spec.count - 1) / 2) * 10;
            return (
              <div
                key={i}
                className="absolute"
                style={{
                  left: to.x + ox,
                  top: to.y + oy,
                  ['--rot' as string]: `${rot}deg`,
                  animation: `vfx-slash-arc ${dur(340)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(spec.impactMs - 60 + i * 55)} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={50 * spec.scale}
                />
              </div>
            );
          })}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}

      {/* === ATTACK: RUSH IMPACT === */}
      {spec.archetype === 'rush_impact' && (
        <>
          <div
            className="absolute"
            style={{
              left: to.x,
              top: to.y,
              animation: `vfx-impact-pop ${dur(360)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(spec.impactMs - 20)} both`,
            }}
          >
            <VfxMotif
              shape={spec.shape}
              primary={spec.primary}
              secondary={spec.secondary}
              accent={spec.accent}
              size={52 * spec.scale}
            />
          </div>
          {spec.count > 1 &&
            Array.from({ length: spec.count }).map((_, i) => {
              const ang = (i / spec.count) * Math.PI * 2;
              return (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: to.x,
                    top: to.y,
                    ['--sx' as string]: `${Math.cos(ang) * 58}px`,
                    ['--sy' as string]: `${Math.sin(ang) * 44}px`,
                    animation: `vfx-spark-out ${dur(420)} ease-out ${dur(spec.impactMs)} both`,
                  }}
                >
                  <VfxMotif shape={spec.shape} primary={spec.primary} secondary={spec.secondary} accent={spec.accent} size={22} />
                </div>
              );
            })}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}

      {/* === ATTACK: PROJECTILE ORB / MISSILE / LANCE === */}
      {spec.archetype === 'projectile_orb' && (
        <>
          {Array.from({ length: spec.count }).map((_, i) => {
            const linear =
              spec.linear ??
              (spec.shape === 'lance' ||
                spec.shape === 'icicle' ||
                spec.shape === 'missile' ||
                spec.shape === 'bullet' ||
                spec.shape === 'shuriken' ||
                spec.shape === 'gear' ||
                spec.shape === 'drill');
            const spreadY = (i - (spec.count - 1) / 2) * 18;
            return (
              <div
                key={i}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: from.x,
                  top: from.y + spreadY,
                  ['--dx' as string]: `${dx}px`,
                  ['--dy' as string]: `${dy - spreadY}px`,
                  ['--angle' as string]: `${angleDeg}deg`,
                  ['--arc' as string]: `${linear ? 0 : 42 + i * 14}px`,
                  animation: `${linear ? 'vfx-proj-linear' : 'vfx-proj-arc'} ${dur(spec.impactMs + 110)} cubic-bezier(0.22, 1, 0.36, 1) ${dur(i * 65)} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={44 * spec.scale}
                />
              </div>
            );
          })}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}

      {/* === ATTACK: MULTI STRIKE (missiles, bullets, shotgun, twin punches) === */}
      {spec.archetype === 'multi_strike' && (
        <>
          {Array.from({ length: spec.count }).map((_, i) => {
            const offsetY = (i - (spec.count - 1) / 2) * 20;
            const travel = spec.shape === 'missile' || spec.shape === 'bullet' || spec.shape === 'shotgun';
            return travel ? (
              <div
                key={i}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: from.x,
                  top: from.y + offsetY * 0.6,
                  ['--dx' as string]: `${dx}px`,
                  ['--dy' as string]: `${dy + offsetY * 0.4}px`,
                  ['--angle' as string]: `${angleDeg}deg`,
                  animation: `vfx-proj-linear ${dur(290)} ease-in ${dur(i * 60)} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={40 * spec.scale}
                />
              </div>
            ) : (
              <div
                key={i}
                className="absolute"
                style={{
                  left: to.x + (i % 2 === 0 ? -18 : 18),
                  top: to.y + (i % 2 === 0 ? -10 : 12),
                  animation: `vfx-impact-pop ${dur(280)} ease-out ${dur(spec.impactMs - 40 + i * 85)} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={44 * spec.scale}
                />
              </div>
            );
          })}
          {event.hit && (
            <>
              <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
              {spec.count >= 2 && (
                <ImpactBurst
                  x={to.x + 14}
                  y={to.y - 12}
                  spec={spec}
                  dur={dur}
                  delay={spec.impactMs + 95}
                  crit={false}
                />
              )}
            </>
          )}
        </>
      )}

      {/* === ATTACK: BEAM CANNON === */}
      {spec.archetype === 'beam_cannon' && (
        <>
          {/* Muzzle charge orb on attacker */}
          <div
            className="absolute rounded-full"
            style={{
              left: from.x,
              top: from.y,
              width: 38 * spec.scale,
              height: 38 * spec.scale,
              background: `radial-gradient(circle, ${spec.accent}, ${spec.primary}, transparent 74%)`,
              animation: `vfx-impact-pop ${dur(340)} ease-out both`,
            }}
          />
          {/* High-energy angled beam(s) */}
          {Array.from({ length: Math.min(2, spec.count) }).map((_, i) => {
            const beamOffset = spec.count >= 2 ? (i === 0 ? -10 : 10) : 0;
            const beamHeight = 20 * spec.scale * (spec.count >= 2 ? 0.72 : 1);
            return (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  left: from.x,
                  top: from.y + beamOffset,
                  width: dist,
                  height: beamHeight,
                  transformOrigin: '0% 50%',
                  rotate: `${angleDeg}deg`,
                  background: `linear-gradient(to bottom, ${spec.secondary}, ${spec.primary} 30%, ${spec.accent} 50%, ${spec.primary} 70%, ${spec.secondary})`,
                  boxShadow: `0 0 22px ${spec.primary}, 0 0 8px ${spec.accent}`,
                  animation: `vfx-beam-fire ${dur(spec.durationMs - 100)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(50 + i * 40)} both`,
                }}
              />
            );
          })}
          {/* Shaped muzzle & impact motif when beam carries a signature shape */}
          {spec.shape !== 'beam' && (
            <>
              <div
                className="absolute"
                style={{
                  left: from.x,
                  top: from.y,
                  animation: `vfx-impact-pop ${dur(Math.max(300, spec.impactMs + 140))} ease-out both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={34 * spec.scale}
                />
              </div>
              <div
                className="absolute"
                style={{
                  left: to.x,
                  top: to.y,
                  animation: `${
                    spec.shape === 'vortex' || spec.shape === 'spiral' || spec.shape === 'portal' || spec.shape === 'clock' || spec.shape === 'curse'
                      ? 'vfx-vortex-spin'
                      : 'vfx-impact-pop'
                  } ${dur(460)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(Math.max(40, spec.impactMs - 40))} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={(spec.shape === 'cross' ? 88 : 52) * spec.scale}
                />
              </div>
            </>
          )}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}

      {/* === ATTACK: SKY STRIKE (Terra Force, Heaven's Gate, Seven Heavens, Thunder) === */}
      {spec.archetype === 'sky_strike' && (
        <>
          {spec.shape === 'bolt' ? (
            Array.from({ length: spec.count }).map((_, i) => {
              const ox = (i - (spec.count - 1) / 2) * 34;
              return (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: to.x + ox,
                    top: to.y + to.h * 0.16,
                    width: 48 * spec.scale,
                    height: Math.max(220, to.y + 80),
                    animation: `vfx-bolt-flicker ${dur(420)} ease-out ${dur(spec.impactMs - 110 + i * 55)} both`,
                  }}
                >
                  <svg width="100%" height="100%" viewBox="0 0 40 160" preserveAspectRatio="none">
                    <polygon
                      points="26,0 8,66 22,66 10,160 34,58 20,58"
                      fill={spec.primary}
                      stroke={spec.accent}
                      strokeWidth="2"
                      style={{ filter: `drop-shadow(0 0 12px ${spec.secondary})` }}
                    />
                  </svg>
                </div>
              );
            })
          ) : spec.shape === 'spheres' ? (
            Array.from({ length: spec.count }).map((_, i) => {
              const ox = (i - (spec.count - 1) / 2) * 20;
              return (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: to.x + ox,
                    top: to.y + ((i % 2) * 14 - 7),
                    animation: `vfx-sky-drop ${dur(460)} cubic-bezier(0.3, 0, 0.7, 1) ${dur(i * 42)} both`,
                  }}
                >
                  <VfxMotif shape="spheres" primary={spec.primary} secondary={spec.secondary} accent={spec.accent} size={36 * spec.scale} />
                </div>
              );
            })
          ) : (
            Array.from({ length: Math.max(1, spec.count) }).map((_, i) => {
              const multi = spec.count > 1;
              const ox = multi ? (i - (spec.count - 1) / 2) * (spec.shape === 'rock' ? 24 : 28) : 0;
              const oy = multi ? (i % 2) * 14 - 7 : 0;
              const motifSize = (multi ? 46 : 68) * spec.scale;
              return (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: to.x + ox,
                    top: to.y + oy,
                    animation: `vfx-sky-drop ${dur(multi ? 470 : 540)} cubic-bezier(0.22, 1, 0.36, 1) ${dur(i * 65)} both`,
                  }}
                >
                  <VfxMotif
                    shape={spec.shape}
                    primary={spec.primary}
                    secondary={spec.secondary}
                    accent={spec.accent}
                    size={motifSize}
                  />
                </div>
              );
            })
          )}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}

      {/* === ATTACK: SWARM (bubbles, fishes, feathers, bats, crystals) === */}
      {spec.archetype === 'swarm' && (
        <>
          {Array.from({ length: spec.count }).map((_, i) => {
            const spreadY = (i - (spec.count - 1) / 2) * 18;
            const arc = 22 + (i % 3) * 18;
            return (
              <div
                key={i}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: from.x,
                  top: from.y + spreadY * 0.5,
                  ['--dx' as string]: `${dx}px`,
                  ['--dy' as string]: `${dy - spreadY * 0.4}px`,
                  ['--arc' as string]: `${arc}px`,
                  ['--rot' as string]: `${(i % 2 === 0 ? -12 : 12)}deg`,
                  animation: `vfx-proj-arc ${dur(spec.impactMs + 140)} ease-in-out ${dur(i * 48)} both`,
                }}
              >
                <VfxMotif
                  shape={spec.shape}
                  primary={spec.primary}
                  secondary={spec.secondary}
                  accent={spec.accent}
                  size={34 * spec.scale}
                />
              </div>
            );
          })}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}

      {/* === ATTACK: VORTEX / NOVA (Chrono Breaker, Digitalize of Soul, Sol Blaster, Phantom Pain, Terra Crusher) === */}
      {spec.archetype === 'vortex_nova' && (
        <>
          <div
            className="absolute"
            style={{
              left: to.x,
              top: to.y,
              animation: `vfx-vortex-spin ${dur(spec.durationMs - 40)} cubic-bezier(0.16, 1, 0.3, 1) both`,
            }}
          >
            <VfxMotif
              shape={spec.shape}
              primary={spec.primary}
              secondary={spec.secondary}
              accent={spec.accent}
              size={66 * spec.scale}
            />
          </div>
          <div
            className="absolute rounded-full border-[3px]"
            style={{
              left: to.x,
              top: to.y,
              width: 72 * spec.scale,
              height: 72 * spec.scale,
              borderColor: spec.accent,
              boxShadow: `0 0 24px ${spec.primary}`,
              ['--max-scale' as string]: 2.6,
              animation: `vfx-ring-expand ${dur(600)} ease-out ${dur(spec.impactMs - 60)} both`,
            }}
          />
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      )}
      </div>
      {event.corrupted && (isSelf || event.hit) && (
        <CorruptTearBurst
          x={anchor.x}
          y={anchor.y}
          dur={dur}
          delay={isSelf ? 0 : spec.impactMs}
        />
      )}
    </div>
  );
}

export const BattleVfxLayer: React.FC<BattleVfxLayerProps> = ({ events, getAnchor }) => {
  if (events.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden">
      {events.map((ev) => (
        <SingleVfxEffect
          key={ev.id}
          event={ev}
          from={getAnchor(ev.actor)}
          to={getAnchor(ev.target)}
        />
      ))}
    </div>
  );
};
