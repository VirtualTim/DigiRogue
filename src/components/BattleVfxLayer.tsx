import React from 'react';
import { MOVE_VFX } from '../data/moveVfx';
import { MoveVfxEvent } from '../types/game';
import { ArenaAnchor } from './battleVfx/types';
import { VfxMotif } from './battleVfx/VfxMotif';
import { CorruptTearBurst, ImpactBurst } from './battleVfx/VfxBursts';
import { TornadoVfx } from './battleVfx/TornadoVfx';
import { MistCloudVfx } from './battleVfx/MistCloudVfx';
import { BreathStreamVfx } from './battleVfx/BreathStreamVfx';
import { DigitalizeSoulVfx } from './battleVfx/DigitalizeSoulVfx';
import { DarknessClawVfx } from './battleVfx/DarknessClawVfx';
import { SignatureVfx, isSignatureVfx } from './battleVfx/SignatureVfx';
import { BossSignatureVfx, isBossSignatureVfx } from './battleVfx/BossSignatureVfx';

export type { ArenaAnchor };

interface BattleVfxLayerProps {
  events: MoveVfxEvent[];
  getAnchor: (side: 'player' | 'enemy') => ArenaAnchor;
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

      {event.moveId === 'digitalize_soul' ? (
        <>
          <DigitalizeSoulVfx to={to} spec={spec} dur={dur} />
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      ) : event.moveId === 'darkness_claw' ? (
        <>
          <DarknessClawVfx eventId={event.id} to={to} spec={spec} dur={dur} />
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      ) : isSignatureVfx(event.moveId) ? (
        <>
          <SignatureVfx
            event={event}
            from={from}
            to={to}
            spec={spec}
            dur={dur}
            angleDeg={angleDeg}
            dx={dx}
            dy={dy}
            dist={dist}
          />
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      ) : isBossSignatureVfx(event.moveId) ? (
        <>
          <BossSignatureVfx
            event={event}
            from={from}
            to={to}
            spec={spec}
            dur={dur}
            angleDeg={angleDeg}
            dx={dx}
            dy={dy}
          />
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
      ) : (
        <>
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
                boxShadow: `0 0 10px ${spec.primary}`,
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
            const aimDir = spec.shape === 'drill' || spec.shape === 'lance' || spec.shape === 'icicle';
            const rot = aimDir
              ? angleDeg + (i - (spec.count - 1) / 2) * 14
              : -40 + i * 32 - (spec.count - 1) * 12;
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
      {spec.archetype === 'rush_impact' && (() => {
        const aimDir = spec.shape === 'drill' || spec.shape === 'lance' || spec.shape === 'icicle';
        return (
        <>
          <div
            className="absolute"
            style={{
              left: to.x,
              top: to.y,
              animation: `vfx-impact-pop ${dur(360)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(spec.impactMs - 20)} both`,
            }}
          >
            <div style={aimDir ? { rotate: `${angleDeg}deg` } : undefined}>
              <VfxMotif
                shape={spec.shape}
                primary={spec.primary}
                secondary={spec.secondary}
                accent={spec.accent}
                size={52 * spec.scale}
              />
            </div>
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
                  <div style={aimDir ? { rotate: `${(ang * 180) / Math.PI}deg` } : undefined}>
                    <VfxMotif shape={spec.shape} primary={spec.primary} secondary={spec.secondary} accent={spec.accent} size={22} />
                  </div>
                </div>
              );
            })}
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
        );
      })()}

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
                <div
                  style={
                    spec.shape === 'drill' || spec.shape === 'lance' || spec.shape === 'icicle'
                      ? { rotate: `${angleDeg}deg` }
                      : undefined
                  }
                >
                  <VfxMotif
                    shape={spec.shape}
                    primary={spec.primary}
                    secondary={spec.secondary}
                    accent={spec.accent}
                    size={44 * spec.scale}
                  />
                </div>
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

      {/* === ATTACK: BREATH STREAM / FLAMETHROWER (Mega Flame, Blue Blaster, Cocytus Breath) === */}
      {spec.archetype === 'breath_stream' && (
        <>
          <BreathStreamVfx from={from} to={to} dist={dist} angleDeg={angleDeg} spec={spec} dur={dur} />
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
                      fill="none"
                      stroke={spec.secondary}
                      strokeWidth="7"
                      strokeLinejoin="round"
                      opacity="0.38"
                    />
                    <polygon
                      points="26,0 8,66 22,66 10,160 34,58 20,58"
                      fill={spec.primary}
                      stroke={spec.accent}
                      strokeWidth="2"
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
              const dropTilt =
                spec.shape === 'feather'
                  ? 100 + (multi ? (i % 2 === 0 ? -6 : 6) : 0)
                  : spec.shape === 'lance'
                    ? 90 + (multi ? (i % 2 === 0 ? -5 : 5) : 0)
                    : 0;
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
                  <div style={dropTilt ? { rotate: `${dropTilt}deg` } : undefined}>
                    <VfxMotif
                      shape={spec.shape}
                      primary={spec.primary}
                      secondary={spec.secondary}
                      accent={spec.accent}
                      size={motifSize}
                    />
                  </div>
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
            const directed =
              spec.shape === 'lance' ||
              spec.shape === 'icicle' ||
              spec.shape === 'fish' ||
              spec.shape === 'bug' ||
              spec.shape === 'bat';
            const upright = spec.shape === 'bat';
            const flipY = (spec.shape === 'fish' || spec.shape === 'bug') && dx < 0 ? -1 : 1;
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
                  ['--angle' as string]: `${upright ? 0 : angleDeg}deg`,
                  ['--flip-y' as string]: flipY,
                  animation: `${directed ? 'vfx-swarm-directed' : 'vfx-proj-arc'} ${dur(spec.impactMs + 140)} ease-in-out ${dur(i * 48)} both`,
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

      {/* === ATTACK: VORTEX / NOVA (Chrono Breaker, Digitalize of Soul, Sol Blaster, Phantom Pain, Terra Crusher, Black Mist) === */}
      {spec.archetype === 'vortex_nova' &&
        (spec.shape === 'mist' ? (
          <MistCloudVfx to={to} spec={spec} dur={dur} />
        ) : (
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
        ))}

      {/* === ATTACK: TORNADO (God Tornado, Brave Tornado, Black Tornado, Maelstrom, Dark Maelstrom, Spiral Blow) === */}
      {spec.archetype === 'tornado' && (
        <>
          <TornadoVfx eventId={event.id} to={to} spec={spec} dur={dur} />
          {event.hit && (
            <ImpactBurst x={to.x} y={to.y} spec={spec} dur={dur} delay={spec.impactMs} crit={event.crit} />
          )}
        </>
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
