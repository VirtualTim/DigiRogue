import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  KeyRound,
  Maximize2,
  Minimize2,
  Repeat,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BIOMES } from '../data/biomes';
import { EffectiveMove, getEffectiveMove } from '../data/corruptions';
import { groupHeldCores, HELD_CORE_INFO, SCAN_DISC_INFO } from '../data/items';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR, getEffectivenessInfo, MoveId, MOVES } from '../data/moves';
import { SPECIES, SpeciesId } from '../data/species';
import {
  calcScanChance,
  calculateTeamLuck,
  canCaptureEnemy,
  getSpawnDurationMs,
  getStageMultiplier,
  hasAnyAvailableEvo,
  isFinalBossWave,
} from '../engine/battleEngine';
import { preloadSpeciesSprites } from '../engine/spriteResolver';
import { VfxShake } from '../data/moveVfx';
import { CustomSpriteOverride } from '../engine/storage';
import { preloadAllTamerCutouts } from '../engine/tamerPortrait';
import {
  BiomeId,
  DIGIMON_STAGES,
  CapturedInfo,
  DamagePopup,
  DigimonInstance,
  EnemyTamer,
  EvolutionRule,
  EvoRevealInfo,
  MetaSave,
  MoveDef,
  MoveVfxEvent,
  RunState,
  ScanDiscTier,
  ShopOffer,
  SpriteAnimState,
} from '../types/game';
import { ArenaAnchor, BattleVfxLayer } from './BattleVfxLayer';
import { BiomeSelectModal } from './BiomeSelectModal';
import { CaptureModal } from './CaptureModal';
import { DigimonSprite } from './DigimonSprite';
import { StatusVfxOverlay } from './StatusVfxOverlay';
import { EvoModal } from './EvoModal';
import { EvoRevealModal } from './EvoRevealModal';
import { GachaHatchModal } from './GachaHatchModal';
import { ItemTypeIcon } from './ItemTypeIcon';
import { KeyItemsModal } from './KeyItemsModal';
import { getMoveRoleMeta, MoveCategoryIcon } from './MoveCategoryIcon';
import { RunEndModal } from './RunEndModal';
import { ShopModal } from './ShopModal';
import { TamerIntroOverlay } from './TamerIntroOverlay';

interface BattleViewProps {
  run: RunState;
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  playerAnim: SpriteAnimState;
  enemyAnim: SpriteAnimState;
  vfxEvents: MoveVfxEvent[];
  arenaShake: VfxShake;
  bossBanner: {
    title: string;
    subtitle: string;
    detail?: string;
    isFinal: boolean;
    kind?: 'boss' | 'tamer';
  } | null;
  tamerIntro: { tamer: EnemyTamer; wave: number; nonce: number } | null;
  onDismissTamerIntro: () => void;
  shieldBreakPulse: boolean;
  popups: DamagePopup[];
  scanDiscThrowing: boolean;
  newlyCaptured: CapturedInfo | null;
  onDismissCaptured: () => void;
  onSwapCaptured: (replaceIdx: number) => void;
  evoReveal: EvoRevealInfo | null;
  onDismissEvoReveal: () => void;
  onSelectMove: (move: MoveDef | EffectiveMove) => void;
  onSwitchMon: (idx: number) => void;
  onThrowDisc: (tier: ScanDiscTier) => void;
  onSetMenu: (menu: RunState['activeMenu']) => void;
  onBuyOffer: (offer: ShopOffer, targetIdx?: number, isFree?: boolean) => void;
  onRerollShop: () => void;
  onApplyCorruption: (partyIdx: number, slotIdx: number) => void;
  onContinueFromShop: () => void;
  onSelectBiome: (biomeId: BiomeId) => void;
  onDigivolve: (partyIdx: number, rule: EvolutionRule) => void;
  onDegenerate: (partyIdx: number, targetId: SpeciesId) => void;
  onReplaceMove: (partyIdx: number, slotIdx: number, moveId: MoveId) => void;
  onCycleSpeed: () => void;
  onToggleMute: () => void;
  onDismissHatched: () => void;
  onExitToTitle: () => void;
  onRestartRun: () => void;
  evoRequest?: { monUid: string; tab: 'evolve' | 'moves'; nonce: number } | null;
  onConsumeEvoRequest?: () => void;
}

export const BattleView: React.FC<BattleViewProps> = ({
  run,
  meta,
  customSprites,
  playerAnim,
  enemyAnim,
  vfxEvents,
  arenaShake,
  bossBanner,
  tamerIntro,
  onDismissTamerIntro,
  shieldBreakPulse,
  popups,
  scanDiscThrowing,
  newlyCaptured,
  onDismissCaptured,
  onSwapCaptured,
  evoReveal,
  onDismissEvoReveal,
  onSelectMove,
  onSwitchMon,
  onThrowDisc,
  onSetMenu,
  onBuyOffer,
  onRerollShop,
  onApplyCorruption,
  onContinueFromShop,
  onSelectBiome,
  onDigivolve,
  onDegenerate,
  onReplaceMove,
  onCycleSpeed,
  onToggleMute,
  onDismissHatched,
  onExitToTitle,
  onRestartRun,
  evoRequest,
  onConsumeEvoRequest,
}) => {
  const [evoIdx, setEvoIdx] = useState<number | null>(null);
  const [evoInitialTab, setEvoInitialTab] = useState<'evolve' | 'moves'>('evolve');
  const [showKeyItems, setShowKeyItems] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!evoRequest) return;
    const idx = run.party.findIndex((m) => m.uid === evoRequest.monUid);
    if (idx >= 0) {
      setEvoInitialTab(evoRequest.tab);
      setEvoIdx(idx);
    }
    onConsumeEvoRequest?.();
  }, [evoRequest, run.party, onConsumeEvoRequest]);

  useEffect(() => {
    preloadAllTamerCutouts();
  }, []);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  const arenaRef = useRef<HTMLDivElement>(null);
  const enemySpriteRef = useRef<HTMLDivElement>(null);
  const playerSpriteRef = useRef<HTMLDivElement>(null);

  const getSpriteAnchor = useCallback((side: 'player' | 'enemy'): ArenaAnchor => {
    const arena = arenaRef.current;
    const node = side === 'player' ? playerSpriteRef.current : enemySpriteRef.current;
    if (arena && node) {
      const ar = arena.getBoundingClientRect();
      const nr = node.getBoundingClientRect();
      if (ar.width > 0 && ar.height > 0 && nr.width > 0 && nr.height > 0) {
        return {
          x: nr.left - ar.left + nr.width / 2,
          y: nr.top - ar.top + nr.height / 2,
          w: nr.width,
          h: nr.height,
        };
      }
    }
    const w = arena?.clientWidth || 800;
    const h = arena?.clientHeight || 420;
    return side === 'player'
      ? { x: w * 0.22, y: h * 0.72, w: 128, h: 128 }
      : { x: w * 0.78, y: h * 0.32, w: 120, h: 120 };
  }, []);

  const shakeClass =
    arenaShake === 'heavy'
      ? 'anim-shake-heavy'
      : arenaShake === 'medium'
      ? 'anim-shake-medium'
      : arenaShake === 'light'
      ? 'anim-shake-light'
      : '';

  const player = run.party[run.activeIdx];
  const playerSp = SPECIES[player.speciesId];
  const enemy = run.enemy;
  const enemySp = SPECIES[enemy.speciesId];
  const biome = BIOMES[run.biomeId];
  const activeBackdrop = biome.backdrops?.length
    ? biome.backdrops[(run.wave - 1) % biome.backdrops.length]
    : undefined;
  const teamLuck = useMemo(
    () => calculateTeamLuck(run.party, run.luckBonus),
    [run.party, run.luckBonus]
  );
  const partyEvoReady = useMemo(
    () => run.party.map((m) => hasAnyAvailableEvo(m, run.bag, meta)),
    [run.party, run.bag, meta]
  );
  const anyPartyEvoReady = useMemo(
    () => partyEvoReady.some(Boolean),
    [partyEvoReady]
  );
  const enemyScanPct = meta.scanProgress[enemy.speciesId] ?? 0;

  const partySpeciesKey = run.party.map((m) => m.speciesId).join(',');
  useEffect(() => {
    const ids = new Set<SpeciesId>();
    for (const mon of run.party) {
      const sp = SPECIES[mon.speciesId];
      ids.add(sp.id);
      for (const evo of sp.evolutions) ids.add(evo.targetId);
      for (const degId of sp.degenerateTo) ids.add(degId);
    }
    preloadSpeciesSprites(ids, meta.settings.spriteMode, meta.settings.mirrorBaseUrl, customSprites);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partySpeciesKey, meta.settings.spriteMode, meta.settings.mirrorBaseUrl, customSprites]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (run.newlyHatched.length > 0) return;
      if (evoReveal) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onDismissEvoReveal();
        }
        return;
      }
      if (newlyCaptured) return;
      if (showKeyItems) {
        if (e.key === 'Escape') setShowKeyItems(false);
        return;
      }
      if (evoIdx !== null) {
        if (e.key === 'Escape') setEvoIdx(null);
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        onToggleMute();
        return;
      }
      if (e.key.toLowerCase() === 's') {
        onCycleSpeed();
        return;
      }
      if (run.phase === 'PLAYER_CHOICE') {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'x') {
          onSetMenu('main');
        } else if (['1', '2', '3', '4'].includes(e.key) && run.activeMenu === 'moves') {
          const slot = player.moves[Number(e.key) - 1];
          const baseMove = slot ? MOVES[slot.moveId] : undefined;
          const move = baseMove ? getEffectiveMove(baseMove, slot?.corruption) : undefined;
          if (move && move.spCost <= player.sp) onSelectMove(move);
        } else if (e.key === '1' && run.activeMenu === 'main') {
          onSetMenu('moves');
        } else if (e.key === '2' && run.activeMenu === 'main') {
          onSetMenu('bag');
        } else if (e.key === '3' && run.activeMenu === 'main') {
          onSetMenu('switch');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run.phase, run.activeMenu, run.newlyHatched.length, player, evoIdx, showKeyItems, newlyCaptured, evoReveal, onDismissEvoReveal, onToggleMute, onCycleSpeed, onSetMenu, onSelectMove]);

  const hpPct = (m: DigimonInstance) => Math.max(0, Math.min(100, (m.hp / Math.max(1, m.maxHp)) * 100));
  const spPct = (m: DigimonInstance) => Math.max(0, Math.min(100, (m.sp / Math.max(1, m.maxSp)) * 100));
  const expPct = (m: DigimonInstance) =>
    m.level >= m.aptitude ? 100 : Math.max(0, Math.min(100, (m.exp / Math.max(1, m.expToNext)) * 100));

  const hpColor = (pct: number) => (pct > 50 ? '#10b981' : pct > 24 ? '#f59e0b' : '#f43f5e');

  const renderLevelRing = (
    level: number,
    pct: number,
    ringColor: string,
    tooltip?: string
  ) => {
    const size = 44;
    const stroke = 3.5;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct));
    const dashOffset = c * (1 - clamped / 100);
    return (
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
        title={tooltip}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="#070B12"
            stroke="#164E6B"
            strokeWidth={stroke}
          />
          {clamped > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={ringColor}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              className="transition-all duration-300"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none font-mono-nums">
          <span className="text-[7px] uppercase tracking-wider text-slate-400">Lv</span>
          <span className="text-sm font-bold text-white mt-[1px]">{level}</span>
        </div>
      </div>
    );
  };

  const isBusy = run.phase === 'TURN_EXECUTION' || run.phase === 'SPAWNING' || run.phase === 'WAVE_CLEAR';
  const enemyAttr = ATTRIBUTE_STYLE[enemySp.attribute];
  const playerAttr = ATTRIBUTE_STYLE[playerSp.attribute];

  const latestLog = run.battleLog[run.battleLog.length - 1] ?? `A wild ${enemySp.name} appeared!`;

  const getActiveStatStages = (mon: DigimonInstance) => {
    const labels: { key: keyof DigimonInstance['statStages']; label: string }[] = [
      { key: 'atk', label: 'ATK' },
      { key: 'def', label: 'DEF' },
      { key: 'int', label: 'INT' },
      { key: 'res', label: 'RES' },
      { key: 'spd', label: 'SPD' },
    ];
    return labels
      .map(({ key, label }) => {
        const stage = mon.statStages[key] ?? 0;
        if (stage === 0) return null;
        const mult = getStageMultiplier(stage);
        const pct = Math.round((mult - 1) * 100);
        return {
          key,
          label,
          stage,
          pctText: pct > 0 ? `+${pct}%` : `${pct}%`,
          multText: `${mult.toFixed(2).replace(/\.?0+$/, '')}×`,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  };

  const enemyStages = getActiveStatStages(enemy);
  const playerStages = getActiveStatStages(player);
  const renderHudEffects = (
    stages: typeof enemyStages,
    heldCores: DigimonInstance['heldCores']
  ) => {
    if (stages.length === 0 && heldCores.length === 0) return null;
    return (
      <div className="mt-1.5 pt-1 border-t border-cyan-400/25 flex flex-col gap-0.5 text-[10px] leading-tight font-mono-nums">
        {stages.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            {stages.map((s, i) => (
              <React.Fragment key={s.key}>
                {i > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                <span
                  title={`${s.label} ${s.stage > 0 ? '+' : ''}${s.stage} stage (${s.multText})`}
                  className={s.stage > 0 ? 'text-emerald-300' : 'text-rose-300'}
                >
                  {s.label} {s.pctText}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
        {heldCores.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-amber-200">
            {groupHeldCores(heldCores).map(({ id, count }, i) => (
              <React.Fragment key={id}>
                {i > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                <span title={`${HELD_CORE_INFO[id].name}${count > 1 ? ` ×${count}` : ''}: ${HELD_CORE_INFO[id].description}`}>
                  {count > 1 ? `${HELD_CORE_INFO[id].short}×${count}` : HELD_CORE_INFO[id].short}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    );
  };
  const isBossEncounter = Boolean(enemy.isBoss || (!run.enemyTamer && run.wave % 10 === 0));
  const isFinalBossEncounter = isBossEncounter && isFinalBossWave(run.wave, run.mode);
  const bossShieldsMax = enemy.bossShieldsMax ?? (isBossEncounter ? (isFinalBossEncounter ? 4 : run.wave >= 50 ? 3 : 2) : 0);
  const bossShieldsBroken = enemy.bossShieldsBroken ?? 0;
  const unbrokenShields = Math.max(0, bossShieldsMax - 1 - bossShieldsBroken);
  const enemySpriteSize =
    (enemySp.stage === DIGIMON_STAGES.MEGA ? 148 : enemySp.stage === DIGIMON_STAGES.ULTIMATE ? 136 : 120) +
    (isFinalBossEncounter ? 30 : isBossEncounter ? 20 : 0);

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col bg-[#070B12] text-slate-100">
      {/* Slim Top HUD */}
      <header className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-b-2 border-[#228DB8] bg-[#0D1626] shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onExitToTitle}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Save & Exit
          </button>
          <div className="flex items-center gap-2 text-xs font-mono-nums truncate">
            <span className="font-display font-bold text-amber-400 text-sm whitespace-nowrap">
              Wave {run.wave}
              {run.mode === 'classic' ? '/100' : ''}
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="text-slate-200 truncate">{biome.name}</span>
            <span aria-hidden="true" className="text-slate-500 hidden sm:inline">·</span>
            <span className="text-amber-300 hidden sm:inline">{run.bits} Bits</span>
            <span aria-hidden="true" className="text-slate-500 hidden md:inline">·</span>
            <span className="text-sky-300 hidden md:inline">Luck +{teamLuck}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowKeyItems(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 transition-colors whitespace-nowrap"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            Key Items
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="p-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-slate-200 hover:border-cyan-300 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 text-amber-400" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleMute}
            aria-label={meta.settings.muted ? 'Unmute audio' : 'Mute audio'}
            className="p-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-slate-200 hover:border-cyan-300 transition-colors"
          >
            {meta.settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Arena Stage */}
      <div
        ref={arenaRef}
        className={`relative flex-1 min-h-0 overflow-hidden ${shakeClass} ${
          run.phase === 'SHOP' ||
          run.phase === 'BIOME_SELECT' ||
          run.phase === 'RUN_END' ||
          run.newlyHatched.length > 0 ||
          Boolean(newlyCaptured) ||
          Boolean(evoReveal) ||
          Boolean(tamerIntro) ||
          evoIdx !== null ||
          showKeyItems
            ? 'arena-paused'
            : ''
        }`}
      >
        {/* Biome background (rotates thematic variants each wave) */}
        <div
          className="absolute inset-0 bg-cover transition-[filter,background-image] duration-500"
          title={activeBackdrop?.label}
          style={{
            backgroundImage: `url(${activeBackdrop?.image ?? biome.image}), ${biome.fallbackGradient}`,
            backgroundPosition: activeBackdrop?.position ?? 'center',
            filter: activeBackdrop?.filter,
            transform: activeBackdrop?.flipX ? 'scaleX(-1)' : undefined,
          }}
        />
        {activeBackdrop?.tintOverlay && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ background: activeBackdrop.tintOverlay }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#070B12]/70" />

        {/* Boss / Tamer entrance banner */}
        {bossBanner && (
          <div className="pointer-events-none absolute top-14 sm:top-16 left-1/2 z-30 w-[min(92%,460px)] anim-boss-banner">
            <div
              className={`px-4 py-2 rounded-lg border-2 text-center backdrop-blur-md shadow-2xl ${
                bossBanner.isFinal
                  ? 'bg-[#2a0c18]/92 border-rose-400 shadow-[0_0_32px_rgba(244,63,94,0.45)]'
                  : bossBanner.kind === 'tamer'
                  ? 'bg-[#0a1d2e]/92 border-sky-400 shadow-[0_0_28px_rgba(56,189,248,0.4)]'
                  : 'bg-[#1f1609]/92 border-amber-400 shadow-[0_0_28px_rgba(245,158,11,0.4)]'
              }`}
            >
              <div
                className={`text-[10px] font-mono-nums uppercase tracking-[0.22em] font-semibold ${
                  bossBanner.isFinal
                    ? 'text-rose-300'
                    : bossBanner.kind === 'tamer'
                    ? 'text-sky-300'
                    : 'text-amber-300'
                }`}
              >
                {bossBanner.title}
              </div>
              <div className="font-display text-lg sm:text-xl font-bold text-white leading-tight mt-0.5">
                {bossBanner.subtitle}
              </div>
              {bossBanner.detail && (
                <div className="text-[11px] font-mono-nums text-slate-200 mt-0.5">
                  {bossBanner.detail}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enemy HUD plate (top-left) */}
        <div
          className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-4 z-10 w-[258px] sm:w-[308px] px-1.5 py-1.5 rounded-lg bg-[#0D1626]/92 backdrop-blur-sm ${
            isFinalBossEncounter
              ? 'border-2 border-rose-400/90 shadow-[0_0_26px_rgba(244,63,94,0.28)]'
              : isBossEncounter
              ? 'border-2 border-amber-400/85 shadow-[0_0_24px_rgba(245,158,11,0.24)]'
              : run.enemyTamer
              ? 'border-2 border-sky-400/75 shadow-[0_0_22px_rgba(56,189,248,0.22)]'
              : 'border-2 border-[#228DB8] shadow-xl'
          }`}
        >
          {run.enemyTamer && (
            <div className="flex items-center justify-between gap-2 text-[10px] leading-tight font-mono-nums mb-1 pb-1 border-b border-sky-400/25">
              <span className="text-sky-300 font-semibold truncate">
                {run.enemyTamer.title} {run.enemyTamer.name}
              </span>
              <span className="text-slate-200 shrink-0">
                {run.enemyTamer.team.filter((t) => t.hp > 0).length}/{run.enemyTamer.team.length} left
              </span>
            </div>
          )}
          {isBossEncounter && (
            <div className="flex items-center justify-between gap-2 text-[10px] leading-tight font-mono-nums mb-1">
              <span className={isFinalBossEncounter ? 'text-rose-300 font-semibold uppercase tracking-wider' : 'text-amber-300 font-semibold uppercase tracking-wider'}>
                {isFinalBossEncounter ? 'Final Boss' : 'Zone Guardian'}
              </span>
              {bossShieldsMax > 1 && (
                <span className="text-slate-200">
                  {unbrokenShields > 0 ? `${unbrokenShields} Shield${unbrokenShields === 1 ? '' : 's'}` : 'Shields Broken'}
                </span>
              )}
            </div>
          )}
          <div className="flex items-center gap-2">
            {renderLevelRing(
              enemy.level,
              isBossEncounter ? 100 : enemyScanPct,
              isFinalBossEncounter
                ? '#fb7185'
                : isBossEncounter
                ? '#fbbf24'
                : enemyScanPct >= 100
                ? '#34d399'
                : '#38bdf8',
              isBossEncounter
                ? `Lv.${enemy.level}`
                : `Lv.${enemy.level} · Scan ${Math.min(100, enemyScanPct)}%`
            )}
            <div className="min-w-0 flex-1">
              <div className="font-display text-sm sm:text-base font-bold text-white leading-tight truncate">
                {enemySp.name}
                {enemy.variantTier > 0 && (
                  <span className="ml-1 text-amber-300 text-xs">★{enemy.variantTier}</span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[11px] leading-tight text-slate-300 truncate">
                <span style={{ color: enemyAttr.color }}>{enemyAttr.label}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: ELEMENT_COLOR[enemySp.element] }}>{enemySp.element}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-nums">Scan {enemyScanPct}%</span>
                {enemy.status && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 uppercase font-mono-nums">{enemy.status}</span>
                  </>
                )}
              </div>
              <div className="mt-1 grid grid-cols-[18px_1fr_56px] items-center gap-1.5 text-[10px] leading-none font-mono-nums text-slate-300">
                <span className="text-slate-400">HP</span>
                <div className={`relative rounded-none bg-[#070B12] overflow-hidden border ${isBossEncounter ? 'h-2.5 border-amber-300/60' : 'h-2 border-cyan-400/35'}`}>
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${hpPct(enemy)}%`, backgroundColor: hpColor(hpPct(enemy)) }}
                  />
                  {isBossEncounter &&
                    bossShieldsMax > 1 &&
                    Array.from({ length: bossShieldsMax - 1 }).map((_, idx) => {
                      const segIdx = idx + 1;
                      const leftPct = (segIdx / bossShieldsMax) * 100;
                      const broken = bossShieldsBroken >= bossShieldsMax - segIdx;
                      return (
                        <div
                          key={segIdx}
                          className={`pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2 ${
                            broken ? 'bg-slate-600/60' : 'bg-amber-200 shadow-[0_0_6px_rgba(253,224,71,0.95)]'
                          }`}
                          style={{ left: `${leftPct}%` }}
                        />
                      );
                    })}
                </div>
                <span className="whitespace-nowrap text-right">
                  {enemy.hp}/{enemy.maxHp}
                </span>
              </div>
            </div>
          </div>
          {renderHudEffects(enemyStages, enemy.heldCores)}
        </div>

        {/* Enemy Sprite (upper-right) */}
        <div className="absolute right-[4%] sm:right-[9%] top-[14%] sm:top-[18%] flex flex-col items-center">
          <div ref={enemySpriteRef} className="relative flex flex-col items-center">
            {isBossEncounter && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[58%] rounded-full anim-boss-aura"
                style={{
                  width: enemySpriteSize * 1.45,
                  height: enemySpriteSize * 1.25,
                  background: isFinalBossEncounter
                    ? 'radial-gradient(ellipse, rgba(244,63,94,0.42) 0%, rgba(88,28,135,0.28) 46%, transparent 74%)'
                    : 'radial-gradient(ellipse, rgba(245,158,11,0.34) 0%, rgba(15,23,42,0.36) 48%, transparent 74%)',
                }}
              />
            )}
            <div className={`${enemy.status ? `status-tint-${enemy.status}` : ''} ${enemy.status === 'freeze' ? 'sprite-frozen' : ''}`.trim()}>
              <DigimonSprite
                key={enemy.uid}
                speciesId={enemy.speciesId}
                size={enemySpriteSize}
                anim={enemyAnim}
                spawnTone={isBossEncounter ? 'rose' : 'amber'}
                spawnDurationMs={getSpawnDurationMs(meta.settings.battleSpeed)}
                variantTier={enemy.variantTier}
                spriteMode={meta.settings.spriteMode}
                mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                customSprites={customSprites}
                frozen={enemy.status === 'freeze'}
              />
            </div>
            <StatusVfxOverlay status={enemy.status} size={enemySpriteSize} />
            {shieldBreakPulse && (
              <>
                <div className="pointer-events-none absolute left-1/2 top-1/2 w-28 h-28 rounded-full border-[4px] border-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.9)] anim-shield-break" />
                <div className="pointer-events-none absolute left-1/2 top-1/2 w-20 h-20 rounded-full border-2 border-white anim-shield-break" />
              </>
            )}
            <div
              className="w-36 h-4 -mt-3 rounded-[100%] blur-[1px]"
              style={{ background: `radial-gradient(ellipse, ${biome.floorTint}, rgba(0,0,0,0.45) 70%)` }}
            />
            {scanDiscThrowing && (
              <div className="pointer-events-none absolute top-1/2 left-1/2 w-10 h-10 rounded-full border-4 border-sky-300 bg-amber-400/80 anim-scan-disc" />
            )}
            {popups
              .filter((p) => p.target === 'enemy')
              .map((p, idx) => (
                <div
                  key={p.id}
                  style={{ top: `${-16 - idx * 28}px` }}
                  className={`pointer-events-none absolute left-1/2 font-display font-bold text-xl sm:text-2xl whitespace-nowrap anim-dmg-pop drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                    p.tone === 'crit'
                      ? 'text-amber-300'
                      : p.tone === 'weak'
                      ? 'text-emerald-300'
                      : p.tone === 'resist'
                      ? 'text-slate-300'
                      : p.tone === 'miss'
                      ? 'text-sky-200'
                      : 'text-white'
                  }`}
                >
                  {p.text}
                </div>
              ))}
          </div>
        </div>

        {/* Player Sprite (lower-left) */}
        <div className="absolute left-[4%] sm:left-[9%] bottom-[6%] sm:bottom-[10%] flex flex-col items-center">
          <div ref={playerSpriteRef} className="relative flex flex-col items-center">
            <div className={`${player.status ? `status-tint-${player.status}` : ''} ${player.status === 'freeze' ? 'sprite-frozen' : ''}`.trim()}>
              <DigimonSprite
                speciesId={player.speciesId}
                size={playerSp.stage === DIGIMON_STAGES.MEGA ? 156 : playerSp.stage === DIGIMON_STAGES.ULTIMATE ? 142 : 128}
                flipX
                anim={playerAnim}
                spawnTone="cyan"
                spawnDurationMs={getSpawnDurationMs(meta.settings.battleSpeed)}
                variantTier={player.variantTier}
                spriteMode={meta.settings.spriteMode}
                mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                customSprites={customSprites}
                frozen={player.status === 'freeze'}
              />
            </div>
            <StatusVfxOverlay
              status={player.status}
              size={playerSp.stage === DIGIMON_STAGES.MEGA ? 156 : playerSp.stage === DIGIMON_STAGES.ULTIMATE ? 142 : 128}
              flipX
            />
            <div
              className="w-40 h-5 -mt-3 rounded-[100%] blur-[1px]"
              style={{ background: `radial-gradient(ellipse, ${biome.floorTint}, rgba(0,0,0,0.5) 70%)` }}
            />
            {popups
              .filter((p) => p.target === 'player')
              .map((p, idx) => (
                <div
                  key={p.id}
                  style={{ top: `${-16 - idx * 28}px` }}
                  className={`pointer-events-none absolute left-1/2 font-display font-bold text-xl sm:text-2xl whitespace-nowrap anim-dmg-pop drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                    p.tone === 'heal'
                      ? 'text-emerald-300'
                      : p.tone === 'crit'
                      ? 'text-rose-300'
                      : p.tone === 'status'
                      ? 'text-amber-300'
                      : 'text-white'
                  }`}
                >
                  {p.text}
                </div>
              ))}
          </div>
        </div>

        {/* Unique Per-Move VFX Overlay */}
        <BattleVfxLayer events={vfxEvents} getAnchor={getSpriteAnchor} />

        {/* Player HUD plate (bottom-right) */}
        <div className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-4 z-10 w-[264px] sm:w-[312px] px-1.5 py-1.5 rounded-lg bg-[#0D1626]/92 border-2 border-[#228DB8] backdrop-blur-sm shadow-xl">
          <div className="flex items-center gap-2">
            {renderLevelRing(
              player.level,
              player.level >= player.aptitude ? 100 : expPct(player),
              player.level >= player.aptitude ? '#34d399' : '#fbbf24',
              player.level >= player.aptitude
                ? `Lv.${player.level} · EXP MAX`
                : `Lv.${player.level} · EXP ${Math.round(expPct(player))}%`
            )}
            <div className="min-w-0 flex-1">
              <div className="font-display text-sm sm:text-base font-bold text-white leading-tight truncate">
                {playerSp.name}
                {player.variantTier > 0 && (
                  <span className="ml-1 text-amber-300 text-xs">★{player.variantTier}</span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[11px] leading-tight text-slate-300 truncate">
                <span style={{ color: playerAttr.color }}>{playerAttr.label}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: ELEMENT_COLOR[playerSp.element] }}>{playerSp.element}</span>
                {player.talentBonus > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums text-sky-300">+{player.talentBonus}%</span>
                  </>
                )}
                {player.status && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-300 uppercase font-mono-nums">{player.status}</span>
                  </>
                )}
              </div>
              <div className="mt-1 space-y-1">
                <div className="grid grid-cols-[18px_1fr_56px] items-center gap-1.5 text-[10px] leading-none font-mono-nums text-slate-300">
                  <span className="text-slate-400">HP</span>
                  <div className="h-2 rounded-none bg-[#070B12] overflow-hidden border border-cyan-400/35">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${hpPct(player)}%`, backgroundColor: hpColor(hpPct(player)) }}
                    />
                  </div>
                  <span className="whitespace-nowrap text-right">
                    {player.hp}/{player.maxHp}
                  </span>
                </div>
                <div className="grid grid-cols-[18px_1fr_56px] items-center gap-1.5 text-[10px] leading-none font-mono-nums text-slate-300">
                  <span className="text-slate-400">SP</span>
                  <div className="h-2 rounded-none bg-[#070B12] overflow-hidden border border-cyan-400/35">
                    <div
                      className="h-full bg-sky-400 transition-all"
                      style={{ width: `${spPct(player)}%` }}
                    />
                  </div>
                  <span className="whitespace-nowrap text-right">
                    {player.sp}/{player.maxSp}
                  </span>
                </div>
              </div>
            </div>
          </div>
          {renderHudEffects(playerStages, player.heldCores)}
        </div>
      </div>

      {/* Bottom Tactical Command Deck */}
      <footer className="shrink-0 h-[220px] md:h-[144px] bg-[#0D1626] border-t-2 border-[#228DB8] px-2.5 sm:px-3 py-1.5 z-20 overflow-hidden">
        <div className="max-w-[1360px] mx-auto h-full min-h-0 grid grid-cols-1 md:grid-cols-[1fr_1.45fr] grid-rows-[64px_1fr] md:grid-rows-1 gap-1.5 md:gap-2.5 items-stretch">
          {/* Battle narration log */}
          <div className="px-2.5 py-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] flex flex-col justify-between gap-1 min-h-0 overflow-hidden">
            <p className="text-xs sm:text-sm font-medium text-white leading-snug line-clamp-2">{latestLog}</p>
            <div className="space-y-0.5 flex-1 min-h-0 overflow-y-auto text-[10px] leading-tight text-slate-400 border-t-2 border-[#228DB8]/60 pt-1">
              {run.battleLog
                .slice(-4, -1)
                .reverse()
                .map((line, i) => (
                  <div key={`${i}_${line}`}>{line}</div>
                ))}
            </div>
          </div>

          {/* Interactive Command Grid */}
          <div className="flex flex-col h-full min-h-0 overflow-hidden">
            {run.phase === 'FORCE_SWITCH' ? (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="text-[11px] font-semibold text-rose-300 leading-tight shrink-0">
                  {player.hp <= 0
                    ? `${playerSp.name} fainted. Choose the next partner to deploy.`
                    : `${playerSp.name} was forced out! Choose another partner to deploy.`}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-1 flex-1 min-h-0 overflow-y-auto">
                  {run.party.map((mon, idx) => {
                    const mSp = SPECIES[mon.speciesId];
                    const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                    const disabled = mon.hp <= 0 || idx === run.activeIdx;
                    return (
                      <button
                        key={mon.uid}
                        disabled={disabled}
                        onClick={() => onSwitchMon(idx)}
                        className="flex items-center gap-1.5 px-1.5 py-1 rounded-md bg-[#070B12] border-2 border-[#228DB8] hover:border-cyan-300 disabled:opacity-40 text-left transition-colors min-h-0"
                      >
                        <DigimonSprite speciesId={mon.speciesId} size={28} variantTier={mon.variantTier} spriteMode={meta.settings.spriteMode} mirrorBaseUrl={meta.settings.mirrorBaseUrl} customSprites={customSprites} />
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-semibold text-white truncate">
                            {mSp.name}
                            {mon.variantTier > 0 && (
                              <span className="ml-1 text-amber-300 font-mono-nums text-[10px]">★{mon.variantTier}</span>
                            )}
                          </div>
                          <div className="text-[10px] truncate">
                            <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                            <span className="text-slate-500"> · </span>
                            <span style={{ color: ELEMENT_COLOR[mSp.element] }}>{mSp.element}</span>
                          </div>
                          <div className="text-[10px] font-mono-nums text-slate-400">
                            {mon.hp}/{mon.maxHp} HP
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : run.activeMenu === 'main' ? (
              <div className="grid grid-cols-2 grid-rows-2 gap-1.5 h-full min-h-0">
                <button
                  disabled={isBusy}
                  onClick={() => onSetMenu('moves')}
                  className="flex items-center justify-center gap-2 px-2.5 py-1 rounded-lg bg-[#FF7A1A] text-slate-950 font-display font-bold text-sm sm:text-base hover:bg-[#FF9442] disabled:opacity-50 transition-colors"
                >
                  <Swords className="w-4 h-4 sm:w-5 sm:h-5" />
                  Fight
                </button>
                <button
                  disabled={isBusy}
                  onClick={() => onSetMenu('bag')}
                  className="flex items-center justify-center gap-2 px-2.5 py-1 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-white font-display font-bold text-sm sm:text-base hover:border-cyan-300 disabled:opacity-50 transition-colors"
                >
                  <Backpack className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400" />
                  Bag / Scan
                </button>
                <button
                  disabled={isBusy}
                  onClick={() => onSetMenu('switch')}
                  className="flex items-center justify-center gap-2 px-2.5 py-1 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-white font-display font-bold text-sm sm:text-base hover:border-cyan-300 disabled:opacity-50 transition-colors"
                >
                  <Repeat className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
                  Party ({run.party.filter((p) => p.hp > 0).length}/{run.party.length})
                </button>
                <button
                  disabled={isBusy}
                  onClick={() => {
                    setEvoInitialTab('evolve');
                    setEvoIdx(run.activeIdx);
                  }}
                  className="relative flex items-center justify-center gap-2 px-2.5 py-1 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-white font-display font-bold text-sm sm:text-base hover:border-emerald-400 disabled:opacity-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                  Digivolve
                  {anyPartyEvoReady && (
                    <span className="text-[11px] font-mono-nums text-emerald-400 ml-0.5">Ready</span>
                  )}
                </button>
              </div>
            ) : run.activeMenu === 'moves' ? (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="grid grid-cols-2 grid-rows-2 gap-1 flex-1 min-h-0">
                  {player.moves.map((slot, idx) => {
                    const baseMove = MOVES[slot.moveId];
                    if (!baseMove) return null;
                    const m = getEffectiveMove(baseMove, slot.corruption);
                    const isCorrupted = Boolean(m.corruption);
                    const cantAfford = m.spCost > player.sp;
                    const effInfo =
                      m.category === 'status'
                        ? null
                        : getEffectivenessInfo(m.element, playerSp.attribute, enemySp.element, enemySp.attribute);
                    const roleMeta = m.category === 'status' ? getMoveRoleMeta(m) : null;
                    const effLabel = effInfo ? effInfo.label : roleMeta!.label;
                    const effColor = effInfo ? effInfo.color : roleMeta!.color;
                    const effEmphasis = effInfo?.tier === 'weak_plus' || effInfo?.tier === 'resist_plus';
                    const effectiveMult =
                      m.detonateMult && enemy.status ? m.detonateMult : m.damageMult;
                    const displayPower =
                      m.category !== 'status'
                        ? effectiveMult !== 1
                          ? Math.max(1, Math.round(m.power * effectiveMult))
                          : m.power
                        : 0;

                    return (
                      <button
                        key={`${slot.moveId}_${idx}`}
                        disabled={isBusy || cantAfford}
                        onClick={() => onSelectMove(m)}
                        title={m.description}
                        className={`px-2.5 py-1 rounded-md border-2 text-left transition-colors flex flex-col justify-center min-h-0 overflow-hidden disabled:opacity-40 ${
                          isCorrupted
                            ? 'move-corrupted'
                            : 'bg-[#070B12] border-[#228DB8] hover:border-cyan-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 leading-tight shrink-0 w-full">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <MoveCategoryIcon move={m} />
                            <span
                              className={`font-display text-sm font-bold truncate ${
                                isCorrupted ? 'move-corrupted-text' : 'text-white'
                              }`}
                            >
                              {m.name}
                            </span>
                          </span>
                          <span
                            className={`text-[11px] font-mono-nums shrink-0 ${
                              isCorrupted && m.spCost !== baseMove.spCost
                                ? 'text-rose-300'
                                : 'text-sky-300'
                            }`}
                          >
                            {m.spCost} SP
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] leading-tight font-mono-nums mt-0.5 shrink-0 w-full">
                          <span className="truncate">
                            <span style={{ color: ELEMENT_COLOR[m.element] }}>{m.element}</span>
                            {m.category !== 'status' && (
                              <span className={effectiveMult > 1 ? 'text-emerald-300' : effectiveMult < 1 ? 'text-rose-300' : ''}>
                                {` · Pwr ${displayPower}${m.hitCount > 1 ? ` ×${m.hitCount}` : ''}`}
                              </span>
                            )}
                          </span>
                          <span
                            className={`shrink-0 ${effEmphasis ? 'font-bold' : ''}`}
                            style={{ color: effColor }}
                            title={effInfo?.tooltip}
                          >
                            {effLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => onSetMenu('main')}
                  className="self-start text-[11px] leading-tight pb-0.5 text-slate-300 hover:text-white underline underline-offset-2 shrink-0"
                >
                  Back to commands (Esc)
                </button>
              </div>
            ) : run.activeMenu === 'bag' ? (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 flex-1 min-h-0">
                  {(['basic_disc', 'data_disc', 'digi_disc', 'master_disc'] as ScanDiscTier[]).map((tier) => {
                    const count = run.bag[tier];
                    const info = SCAN_DISC_INFO[tier];
                    const pct = Math.round(calcScanChance(enemy, tier) * 100);
                    const bossLocked = !run.enemyTamer && !canCaptureEnemy(enemy);
                    return (
                      <button
                        key={tier}
                        disabled={isBusy || count <= 0 || Boolean(run.enemyTamer) || bossLocked}
                        onClick={() => onThrowDisc(tier)}
                        className="px-2 py-1 rounded-md bg-[#070B12] border-2 border-[#228DB8] hover:border-sky-400 disabled:opacity-40 text-left transition-colors flex flex-col justify-center leading-tight min-h-0 overflow-hidden"
                      >
                        <div className="flex items-center gap-1 min-w-0 shrink-0 w-full">
                          <ItemTypeIcon category="disc" color={info.color} className="w-3 h-3 shrink-0" />
                          <span className="text-[11px] font-semibold truncate" style={{ color: info.color }}>
                            {info.name} ×{count}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono-nums text-slate-300 shrink-0 w-full">
                          {run.enemyTamer ? 'Wild only' : bossLocked ? 'Last bar only' : `${pct}% rate`}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <button
                    onClick={() => onSetMenu('main')}
                    className="text-[11px] leading-tight pb-0.5 text-slate-300 hover:text-white underline underline-offset-2"
                  >
                    Back to commands (Esc)
                  </button>
                  <button
                    onClick={() => setShowKeyItems(true)}
                    className="text-[11px] leading-tight pb-0.5 text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    View Key Items &amp; Cores
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-1 flex-1 min-h-0 overflow-y-auto">
                  {run.party.map((mon, idx) => {
                    const mSp = SPECIES[mon.speciesId];
                    const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                    const canEvo = partyEvoReady[idx] ?? false;
                    const isActive = idx === run.activeIdx;
                    return (
                      <div
                        key={mon.uid}
                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded-md border min-h-0 ${
                          isActive ? 'bg-[#FF7A1A]/10 border-amber-400/70' : 'bg-[#070B12] border-[#228DB8]'
                        }`}
                      >
                        <button
                          disabled={isBusy || isActive || mon.hp <= 0}
                          onClick={() => onSwitchMon(idx)}
                          className="flex items-center gap-1 min-w-0 flex-1 text-left disabled:opacity-60"
                        >
                          <DigimonSprite speciesId={mon.speciesId} size={28} variantTier={mon.variantTier} spriteMode={meta.settings.spriteMode} mirrorBaseUrl={meta.settings.mirrorBaseUrl} customSprites={customSprites} />
                          <div className="min-w-0 leading-tight">
                            <div className="text-[11px] font-semibold text-white truncate">
                              {mSp.name}
                              {mon.variantTier > 0 && (
                                <span className="ml-1 text-amber-300 font-mono-nums text-[10px]">★{mon.variantTier}</span>
                              )}
                            </div>
                            <div className="text-[10px] truncate">
                              <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                              <span className="text-slate-500"> · </span>
                              <span style={{ color: ELEMENT_COLOR[mSp.element] }}>{mSp.element}</span>
                            </div>
                            <div className="text-[10px] font-mono-nums text-slate-400">
                              Lv.{mon.level} · {mon.hp}/{mon.maxHp}
                            </div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            setEvoInitialTab('evolve');
                            setEvoIdx(idx);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                            canEvo
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-[#0D1626] text-slate-300 border-2 border-[#228DB8]'
                          }`}
                        >
                          Evo
                        </button>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={() => onSetMenu('main')}
                  className="self-start text-[11px] leading-tight pb-0.5 text-slate-300 hover:text-white underline underline-offset-2 shrink-0"
                >
                  Back to commands (Esc)
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>

      {/* Post-Wave Shop Modal */}
      {run.phase === 'SHOP' && (
        <ShopModal
          run={run}
          meta={meta}
          customSprites={customSprites}
          teamLuck={teamLuck}
          partyEvoReady={partyEvoReady}
          onBuyOffer={onBuyOffer}
          onRerollShop={onRerollShop}
          onApplyCorruption={onApplyCorruption}
          onContinueFromShop={onContinueFromShop}
          onOpenPartyEvo={(partyIdx) => {
            setEvoInitialTab('evolve');
            setEvoIdx(partyIdx);
          }}
        />
      )}

      {/* Biome Selector Modal */}
      {run.phase === 'BIOME_SELECT' && (
        <BiomeSelectModal
          biomeChoices={run.biomeChoices}
          onSelectBiome={onSelectBiome}
        />
      )}

      {/* Scan Capture Celebration Modal */}
      {newlyCaptured && (
        <CaptureModal
          newlyCaptured={newlyCaptured}
          party={run.party}
          activeIdx={run.activeIdx}
          meta={meta}
          customSprites={customSprites}
          onSwapCaptured={onSwapCaptured}
          onDismissCaptured={onDismissCaptured}
        />
      )}

      {/* Newly Hatched Eggs Modal */}
      {run.newlyHatched.length > 0 && (
        <GachaHatchModal
          results={run.newlyHatched}
          spriteMode={meta.settings.spriteMode}
          mirrorBaseUrl={meta.settings.mirrorBaseUrl}
          customSprites={customSprites}
          onClose={onDismissHatched}
        />
      )}

      {/* Run End Summary */}
      {run.phase === 'RUN_END' && (
        <RunEndModal
          run={run}
          onExitToTitle={onExitToTitle}
          onRestartRun={onRestartRun}
        />
      )}

      {/* Evolution & Degenerate Modal */}
      {evoIdx !== null && run.party[evoIdx] && (
        <EvoModal
          key={`evo_modal_${evoInitialTab}`}
          mon={run.party[evoIdx]}
          bag={run.bag}
          meta={meta}
          customSprites={customSprites}
          initialTab={evoInitialTab}
          partyIndex={evoIdx}
          partyCount={run.party.length}
          onNavigateParty={(nextIdx) => setEvoIdx(nextIdx)}
          onDigivolve={(rule) => {
            onDigivolve(evoIdx, rule);
            setEvoIdx(null);
          }}
          onDegenerate={(targetId) => {
            onDegenerate(evoIdx, targetId);
            setEvoIdx(null);
          }}
          onReplaceMove={(slotIdx, moveId) => onReplaceMove(evoIdx, slotIdx, moveId)}
          onClose={() => setEvoIdx(null)}
        />
      )}

      {/* Digivolve / Degenerate Reveal Modal */}
      {evoReveal && (
        <EvoRevealModal
          info={evoReveal}
          spriteMode={meta.settings.spriteMode}
          mirrorBaseUrl={meta.settings.mirrorBaseUrl}
          customSprites={customSprites}
          onClose={onDismissEvoReveal}
        />
      )}

      {/* Key Items & Held Cores Modal */}
      {showKeyItems && (
        <KeyItemsModal
          run={run}
          meta={meta}
          customSprites={customSprites}
          onClose={() => setShowKeyItems(false)}
        />
      )}

      {/* Signal Hijack Rival Tamer Entrance Overlay */}
      {tamerIntro && (
        <TamerIntroOverlay
          key={`tamer_intro_${tamerIntro.nonce}`}
          tamer={tamerIntro.tamer}
          wave={tamerIntro.wave}
          battleSpeed={meta.settings.battleSpeed}
          onComplete={onDismissTamerIntro}
        />
      )}
    </div>
  );
};
