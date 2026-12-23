import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Compass,
  Egg,
  KeyRound,
  Maximize2,
  Minimize2,
  RefreshCw,
  Repeat,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BIOMES } from '../data/biomes';
import { HELD_CORE_INFO, RARITY_COLORS, SCAN_DISC_INFO } from '../data/items';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR, getEffectivenessInfo, MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import {
  calcScanChance,
  calculateTeamLuck,
  canCaptureEnemy,
  getEvoItemHints,
  getStageMultiplier,
  hasAnyAvailableEvo,
} from '../engine/battleEngine';
import { VfxShake } from '../data/moveVfx';
import { CustomSpriteOverride } from '../engine/storage';
import {
  BiomeId,
  CapturedInfo,
  DamagePopup,
  DigimonInstance,
  EvolutionRule,
  EvoRevealInfo,
  HeldCoreId,
  MetaSave,
  MoveDef,
  MoveVfxEvent,
  RunState,
  ScanDiscTier,
  ShopOffer,
  SpriteAnimState,
} from '../types/game';
import { ArenaAnchor, BattleVfxLayer } from './BattleVfxLayer';
import { DigimonSprite } from './DigimonSprite';
import { StatusVfxOverlay } from './StatusVfxOverlay';
import { EvoModal } from './EvoModal';
import { EvoRevealModal } from './EvoRevealModal';
import { ItemTypeIcon } from './ItemTypeIcon';
import { KeyItemsModal } from './KeyItemsModal';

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
  shieldBreakPulse: boolean;
  popups: DamagePopup[];
  scanDiscThrowing: boolean;
  newlyCaptured: CapturedInfo | null;
  onDismissCaptured: () => void;
  onSwapCaptured: (replaceIdx: number) => void;
  evoReveal: EvoRevealInfo | null;
  onDismissEvoReveal: () => void;
  onSelectMove: (move: MoveDef) => void;
  onSwitchMon: (idx: number) => void;
  onThrowDisc: (tier: ScanDiscTier) => void;
  onUseBagItem: (itemId: 'hp_disk' | 'super_hp_disk' | 'sp_disk' | 'revive_disk', targetIdx: number) => void;
  onSetMenu: (menu: RunState['activeMenu']) => void;
  onBuyOffer: (offer: ShopOffer, targetIdx?: number, isFree?: boolean) => void;
  onRerollShop: () => void;
  onContinueFromShop: () => void;
  onSelectBiome: (biomeId: BiomeId) => void;
  onDigivolve: (partyIdx: number, rule: EvolutionRule) => void;
  onDegenerate: (partyIdx: number, targetId: string) => void;
  onReplaceMove: (partyIdx: number, slotIdx: number, moveId: string) => void;
  onCycleSpeed: () => void;
  onToggleMute: () => void;
  onDismissHatched: () => void;
  onExitToTitle: () => void;
  onRestartRun: () => void;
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
  onUseBagItem,
  onSetMenu,
  onBuyOffer,
  onRerollShop,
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
}) => {
  const [evoIdx, setEvoIdx] = useState<number | null>(null);
  const [showKeyItems, setShowKeyItems] = useState(false);
  const [pendingShopOffer, setPendingShopOffer] = useState<{ offer: ShopOffer; isFree: boolean } | null>(null);
  const [swapMode, setSwapMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setSwapMode(false);
  }, [newlyCaptured]);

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
  const [pendingBagHeal, setPendingBagHeal] = useState<'hp_disk' | 'super_hp_disk' | 'sp_disk' | 'revive_disk' | null>(null);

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
  const playerSp = SPECIES[player.speciesId] ?? SPECIES.agumon;
  const enemy = run.enemy;
  const enemySp = SPECIES[enemy.speciesId] ?? SPECIES.agumon;
  const biome = BIOMES[run.biomeId];
  const activeBackdrop = biome.backdrops?.length
    ? biome.backdrops[(run.wave - 1) % biome.backdrops.length]
    : undefined;
  const teamLuck = calculateTeamLuck(run.party, run.luckBonus);
  const enemyScanPct = meta.scanProgress[enemy.speciesId] ?? 0;

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (evoReveal) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onDismissEvoReveal();
        }
        return;
      }
      if (newlyCaptured) {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (swapMode) setSwapMode(false);
          else onDismissCaptured();
        } else if (
          (e.key === 'Enter' || e.key === ' ') &&
          (newlyCaptured.joinedParty || !newlyCaptured.capturedMon)
        ) {
          e.preventDefault();
          onDismissCaptured();
        }
        return;
      }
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
          setPendingBagHeal(null);
        } else if (['1', '2', '3', '4'].includes(e.key) && run.activeMenu === 'moves') {
          const slot = player.moves[Number(e.key) - 1];
          const move = slot ? MOVES[slot.moveId] : undefined;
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
  }, [run.phase, run.activeMenu, player, evoIdx, showKeyItems, newlyCaptured, swapMode, evoReveal, onDismissEvoReveal, onDismissCaptured, onToggleMute, onCycleSpeed, onSetMenu, onSelectMove]);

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

  const formatOfferOwnedInfo = (offer: ShopOffer): { text: string; className: string } | null => {
    if (offer.coreId) {
      const holders = run.party
        .map((mon) => {
          const count = mon.heldCores.filter((c) => c === offer.coreId).length;
          if (count <= 0) return null;
          const name = SPECIES[mon.speciesId]?.name ?? mon.speciesId;
          return count > 1 ? `${name} ×${count}` : name;
        })
        .filter((v): v is string => Boolean(v));
      return holders.length > 0
        ? { text: `Held by: ${holders.join(', ')}`, className: 'text-violet-300' }
        : null;
    }

    switch (offer.itemId) {
      case 'sun_crest':
      case 'moon_crest':
      case 'holy_ring':
      case 'dark_core':
      case 'digi_egg_miracle': {
        const count = run.bag[offer.itemId] ?? 0;
        return {
          text: `Owned: ${count}`,
          className: count > 0 ? 'text-amber-300' : 'text-slate-400',
        };
      }
      case 'exp_share': {
        const count = run.expShareCount ?? 0;
        return {
          text: `Owned: ${count}/4`,
          className: count > 0 ? 'text-amber-300' : 'text-slate-400',
        };
      }
      case 'exp_all': {
        const count = run.expAllCount ?? 0;
        return {
          text: `Owned: ${count}`,
          className: count > 0 ? 'text-amber-300' : 'text-slate-400',
        };
      }
      case 'luck_boost': {
        const count = Math.floor((run.luckBonus ?? 0) / 2);
        return {
          text: `Owned: ${count}`,
          className: count > 0 ? 'text-amber-300' : 'text-slate-400',
        };
      }
      case 'zone_map':
        return {
          text: run.hasZoneMap ? 'Owned: 1/1' : 'Owned: 0/1',
          className: run.hasZoneMap ? 'text-amber-300' : 'text-slate-400',
        };
      case 'basic_disc_pack':
        return { text: `Owned: ${run.bag.basic_disc}`, className: 'text-sky-300' };
      case 'data_disc_pack':
        return { text: `Owned: ${run.bag.data_disc}`, className: 'text-sky-300' };
      case 'digi_disc_pack':
        return { text: `Owned: ${run.bag.digi_disc}`, className: 'text-sky-300' };
      case 'master_disc':
        return {
          text: `Owned: ${run.bag.master_disc}`,
          className: run.bag.master_disc > 0 ? 'text-sky-300' : 'text-slate-400',
        };
      case 'voucher_common':
        return { text: `Owned: ${meta.vouchers.common}`, className: 'text-pink-300' };
      case 'voucher_plus':
        return { text: `Owned: ${meta.vouchers.plus}`, className: 'text-pink-300' };
      default:
        return null;
    }
  };

  const formatHeldCoreSummary = (heldCores: HeldCoreId[]): string => {
    const counts = new Map<HeldCoreId, number>();
    for (const c of heldCores) {
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([id, n]) => (n > 1 ? `${HELD_CORE_INFO[id].short}×${n}` : HELD_CORE_INFO[id].short))
      .join(' · ');
  };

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
  const isBossEncounter = Boolean(enemy.isBoss || (!run.enemyTamer && run.wave % 10 === 0));
  const isFinalBossEncounter = isBossEncounter && run.mode === 'classic' && run.wave === 100;
  const bossShieldsMax = enemy.bossShieldsMax ?? (isBossEncounter ? (isFinalBossEncounter ? 4 : run.wave >= 50 ? 3 : 2) : 0);
  const bossShieldsBroken = enemy.bossShieldsBroken ?? 0;
  const unbrokenShields = Math.max(0, bossShieldsMax - 1 - bossShieldsBroken);
  const enemySpriteSize =
    (enemySp.stage === 'Mega' ? 148 : enemySp.stage === 'Ultimate' ? 136 : 120) +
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
      <div ref={arenaRef} className={`relative flex-1 min-h-0 overflow-hidden ${shakeClass}`}>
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
          {enemyStages.length > 0 && (
            <div className="mt-1.5 pt-1 border-t border-cyan-400/25 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] leading-tight font-mono-nums">
              {enemyStages.map((s, i) => (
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
            <div className={enemy.status ? `status-tint-${enemy.status}` : ''}>
              <DigimonSprite
                key={enemy.uid}
                speciesId={enemy.speciesId}
                size={enemySpriteSize}
                anim={enemyAnim}
                spawnTone={isBossEncounter ? 'rose' : 'amber'}
                spawnDurationMs={
                  meta.settings.battleSpeed === 4 ? 840 : meta.settings.battleSpeed === 2 ? 1160 : 1560
                }
                variantTier={enemy.variantTier}
                spriteMode={meta.settings.spriteMode}
                mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                customSprites={customSprites}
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
              .map((p) => (
                <div
                  key={p.id}
                  className={`absolute -top-4 left-1/2 font-display font-bold text-xl sm:text-2xl whitespace-nowrap anim-dmg-pop drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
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
            <div className={player.status ? `status-tint-${player.status}` : ''}>
              <DigimonSprite
                speciesId={player.speciesId}
                size={playerSp.stage === 'Mega' ? 156 : playerSp.stage === 'Ultimate' ? 142 : 128}
                flipX
                anim={playerAnim}
                spawnTone="cyan"
                spawnDurationMs={
                  meta.settings.battleSpeed === 4 ? 840 : meta.settings.battleSpeed === 2 ? 1160 : 1560
                }
                variantTier={player.variantTier}
                spriteMode={meta.settings.spriteMode}
                mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                customSprites={customSprites}
              />
            </div>
            <StatusVfxOverlay
              status={player.status}
              size={playerSp.stage === 'Mega' ? 156 : playerSp.stage === 'Ultimate' ? 142 : 128}
              flipX
            />
            <div
              className="w-40 h-5 -mt-3 rounded-[100%] blur-[1px]"
              style={{ background: `radial-gradient(ellipse, ${biome.floorTint}, rgba(0,0,0,0.5) 70%)` }}
            />
            {popups
              .filter((p) => p.target === 'player')
              .map((p) => (
                <div
                  key={p.id}
                  className={`absolute -top-4 left-1/2 font-display font-bold text-xl sm:text-2xl whitespace-nowrap anim-dmg-pop drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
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
          {(playerStages.length > 0 || player.heldCores.length > 0) && (
            <div className="mt-1.5 pt-1 border-t border-cyan-400/25 flex flex-col gap-0.5 text-[10px] leading-tight font-mono-nums">
              {playerStages.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  {playerStages.map((s, i) => (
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
              {player.heldCores.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-amber-200">
                  {player.heldCores.map((c, i) => (
                    <React.Fragment key={`${c}_${i}`}>
                      {i > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                      <span>{HELD_CORE_INFO[c].short}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          )}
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
          <div className="flex flex-col h-full min-h-0 overflow-y-auto">
            {run.phase === 'FORCE_SWITCH' ? (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="text-[11px] font-semibold text-rose-300 leading-none shrink-0">
                  {playerSp.name} fainted. Choose the next partner to deploy.
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-1 flex-1 min-h-0">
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
              <div className="grid grid-cols-2 grid-rows-2 gap-1.5 h-full">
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
                  onClick={() => setEvoIdx(run.activeIdx)}
                  className="relative flex items-center justify-center gap-2 px-2.5 py-1 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-white font-display font-bold text-sm sm:text-base hover:border-emerald-400 disabled:opacity-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                  Digivolve
                  {run.party.some((m) => hasAnyAvailableEvo(m, run.bag, meta)) && (
                    <span className="text-[11px] font-mono-nums text-emerald-400 ml-0.5">Ready</span>
                  )}
                </button>
              </div>
            ) : run.activeMenu === 'moves' ? (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="grid grid-cols-2 grid-rows-2 gap-1 flex-1 min-h-0">
                  {player.moves.map((slot, idx) => {
                    const m = MOVES[slot.moveId];
                    if (!m) return null;
                    const cantAfford = m.spCost > player.sp;
                    const effInfo =
                      m.category === 'status'
                        ? null
                        : getEffectivenessInfo(m.element, playerSp.attribute, enemySp.element, enemySp.attribute);
                    const effLabel = effInfo ? effInfo.label : 'Support';
                    const effColor = effInfo ? effInfo.color : '#38bdf8';
                    const effEmphasis = effInfo?.tier === 'weak_plus' || effInfo?.tier === 'resist_plus';

                    return (
                      <button
                        key={`${slot.moveId}_${idx}`}
                        disabled={isBusy || cantAfford}
                        onClick={() => onSelectMove(m)}
                        className="px-2.5 py-1 rounded-md bg-[#070B12] border-2 border-[#228DB8] hover:border-cyan-300 disabled:opacity-40 text-left transition-colors flex flex-col justify-center min-h-0 overflow-hidden"
                      >
                        <div className="flex items-center justify-between gap-2 leading-tight shrink-0 w-full">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <span
                              title={m.category === 'physical' ? 'Physical' : m.category === 'special' ? 'Special' : 'Status'}
                              aria-label={m.category === 'physical' ? 'Physical' : m.category === 'special' ? 'Special' : 'Status'}
                              className="inline-flex shrink-0"
                            >
                              {m.category === 'physical' ? (
                                <Swords className="w-3.5 h-3.5 text-orange-400" />
                              ) : m.category === 'special' ? (
                                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                              ) : (
                                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                            </span>
                            <span className="font-display text-sm font-bold text-white truncate">
                              {m.name}
                            </span>
                          </span>
                          <span className="text-[11px] font-mono-nums text-sky-300 shrink-0">
                            {m.spCost} SP
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] leading-tight font-mono-nums mt-0.5 shrink-0 w-full">
                          <span className="truncate">
                            <span style={{ color: ELEMENT_COLOR[m.element] }}>{m.element}</span>
                            {m.category !== 'status' && ` · Pwr ${m.power}`}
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
                  className="self-start text-[11px] leading-none text-slate-300 hover:text-white underline underline-offset-2 shrink-0"
                >
                  Back to commands (Esc)
                </button>
              </div>
            ) : run.activeMenu === 'bag' ? (
              <div className="flex flex-col h-full min-h-0 gap-1">
                {pendingBagHeal ? (
                  <>
                    <div className="text-[11px] text-amber-300 font-semibold leading-none shrink-0">Select target Digimon:</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-1 flex-1 min-h-0">
                      {run.party.map((mon, idx) => {
                        const mSp = SPECIES[mon.speciesId];
                        const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                        const invalid =
                          pendingBagHeal === 'revive_disk' ? mon.hp > 0 : mon.hp <= 0;
                        return (
                          <button
                            key={mon.uid}
                            disabled={invalid}
                            onClick={() => {
                              onUseBagItem(pendingBagHeal, idx);
                              setPendingBagHeal(null);
                            }}
                            className="px-2 py-1 rounded-md bg-[#070B12] border-2 border-[#228DB8] hover:border-cyan-300 disabled:opacity-40 text-left flex flex-col justify-center leading-tight min-h-0 overflow-hidden"
                          >
                            <div className="text-[11px] font-semibold text-white truncate shrink-0 w-full">{mSp.name}</div>
                            <div className="text-[10px] truncate shrink-0 w-full">
                              <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                              <span className="text-slate-500"> · </span>
                              <span style={{ color: ELEMENT_COLOR[mSp.element] }}>{mSp.element}</span>
                            </div>
                            <div className="text-[10px] font-mono-nums text-slate-400 shrink-0 w-full">
                              HP {mon.hp}/{mon.maxHp} · <span className={pendingBagHeal === 'sp_disk' ? 'text-sky-300' : ''}>SP {mon.sp}/{mon.maxSp}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <button onClick={() => setPendingBagHeal(null)} className="self-start text-[11px] leading-none text-slate-300 underline shrink-0">
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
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
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 flex-1 min-h-0">
                      {(
                        [
                          ['hp_disk', 'HP Recovery'],
                          ['super_hp_disk', 'HP Rec. DX'],
                          ['sp_disk', 'SP Energy'],
                          ['revive_disk', 'Revive Disk'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          disabled={isBusy || run.bag[id] <= 0}
                          onClick={() => setPendingBagHeal(id)}
                          className="px-2 py-1 rounded-md bg-[#070B12] border-2 border-[#228DB8] hover:border-emerald-400 disabled:opacity-40 text-left transition-colors flex flex-col justify-center leading-tight min-h-0 overflow-hidden"
                        >
                          <div className="flex items-center gap-1 min-w-0 shrink-0 w-full">
                            <ItemTypeIcon category="heal" className="w-3 h-3 shrink-0" />
                            <span className="text-[11px] font-semibold text-white truncate">{label}</span>
                          </div>
                          <div className="text-[10px] font-mono-nums text-slate-400 shrink-0 w-full">Owned: {run.bag[id]}</div>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <button
                        onClick={() => onSetMenu('main')}
                        className="text-[11px] leading-none text-slate-300 hover:text-white underline underline-offset-2"
                      >
                        Back to commands (Esc)
                      </button>
                      <button
                        onClick={() => setShowKeyItems(true)}
                        className="text-[11px] leading-none text-amber-300 hover:text-amber-200 underline underline-offset-2"
                      >
                        View Key Items &amp; Cores
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col h-full min-h-0 gap-1">
                <div className="grid grid-cols-2 sm:grid-cols-3 sm:grid-rows-2 gap-1 flex-1 min-h-0">
                  {run.party.map((mon, idx) => {
                    const mSp = SPECIES[mon.speciesId];
                    const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                    const canEvo = hasAnyAvailableEvo(mon, run.bag, meta);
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
                          onClick={() => setEvoIdx(idx)}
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
                  className="self-start text-[11px] leading-none text-slate-300 hover:text-white underline underline-offset-2 shrink-0"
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
        <div className="fixed inset-0 z-40 flex items-center justify-center p-2 bg-black/75 backdrop-blur-sm">
          <div className={`w-full max-w-3xl rounded-xl bg-[#0D1626] p-3 max-h-[92vh] overflow-y-auto ${run.wave % 10 === 0 ? 'border-2 border-amber-400/75 shadow-[0_0_28px_rgba(245,158,11,0.18)]' : 'border-2 border-[#228DB8]'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <h2 className={`font-display text-xl font-bold leading-tight ${run.wave % 10 === 0 ? 'text-amber-300' : 'text-white'}`}>
                  {run.wave % 10 === 0 ? `Zone Guardian Defeated · Wave ${run.wave}` : `Wave ${run.wave} Cleared`}
                </h2>
                <p className="text-xs text-slate-300 font-mono-nums">
                  Bits: <span className="text-amber-400">{run.bits}</span> · Team Luck: +{teamLuck} · Incubating Eggs: {meta.eggs.length}
                  {run.wave % 10 === 0 && (
                    <span className="text-emerald-300"> · Bonus Bits &amp; High-Tier Reward</span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={run.bits < run.rerollCost}
                  onClick={onRerollShop}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-semibold text-slate-200 hover:border-cyan-300 disabled:opacity-40 whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reroll ({run.rerollCost})
                </button>
                <button
                  onClick={onContinueFromShop}
                  className="px-4 py-1.5 rounded-lg bg-[#FF7A1A] text-slate-950 text-xs font-semibold hover:bg-[#FF9442] transition-colors whitespace-nowrap"
                >
                  Next Wave
                </button>
              </div>
            </div>

            {pendingShopOffer ? (
              <div className="p-2.5 rounded-lg bg-[#070B12] border border-amber-400/50 space-y-2">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-300">
                  <ItemTypeIcon category={pendingShopOffer.offer.category} itemId={pendingShopOffer.offer.itemId} className="w-4 h-4 shrink-0" />
                  <span>
                    Apply {pendingShopOffer.offer.name}{pendingShopOffer.isFree ? ' (Free)' : ''} to which partner?
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                  {run.party.map((mon, idx) => {
                    const mSp = SPECIES[mon.speciesId];
                    const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                    const targetCoreId = pendingShopOffer.offer.coreId;
                    const sameCoreCount = targetCoreId
                      ? mon.heldCores.filter((c) => c === targetCoreId).length
                      : 0;
                    const invalid =
                      pendingShopOffer.offer.itemId === 'revive_disk'
                        ? mon.hp > 0
                        : pendingShopOffer.offer.itemId === 'mini_hp_disk'
                        ? mon.hp <= 0
                        : pendingShopOffer.offer.itemId === 'rare_candy'
                        ? mon.level >= mon.aptitude
                        : false;
                    return (
                      <button
                        key={mon.uid}
                        disabled={invalid}
                        onClick={() => {
                          onBuyOffer(pendingShopOffer.offer, idx, pendingShopOffer.isFree);
                          setPendingShopOffer(null);
                        }}
                        className={`flex items-center gap-2 p-1.5 rounded-lg bg-[#0D1626] border hover:border-cyan-300 disabled:opacity-40 text-left ${
                          sameCoreCount > 0 ? 'border-violet-400/75' : 'border-[#228DB8]'
                        }`}
                      >
                        <DigimonSprite speciesId={mon.speciesId} size={36} variantTier={mon.variantTier} spriteMode={meta.settings.spriteMode} mirrorBaseUrl={meta.settings.mirrorBaseUrl} customSprites={customSprites} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="text-xs font-semibold text-white truncate">
                              {mSp.name}
                              {mon.variantTier > 0 && (
                                <span className="ml-1 text-amber-300 font-mono-nums text-[10px]">★{mon.variantTier}</span>
                              )}
                            </span>
                            {sameCoreCount > 0 && (
                              <span className="text-[10px] font-mono-nums text-violet-300 shrink-0">
                                Holds ×{sameCoreCount}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] truncate">
                            <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                            <span className="text-slate-500"> · </span>
                            <span style={{ color: ELEMENT_COLOR[mSp.element] }}>{mSp.element}</span>
                            <span className="text-slate-500"> · </span>
                            <span className="font-mono-nums text-slate-400">Lv.{mon.level}/{mon.aptitude}</span>
                          </div>
                          <div className="text-[10px] font-mono-nums text-slate-400 truncate">
                            HP {mon.hp}/{mon.maxHp} · <span className={pendingShopOffer.offer.itemId === 'sp_disk' ? 'text-sky-300' : ''}>SP {mon.sp}/{mon.maxSp}</span>
                          </div>
                          {mon.heldCores.length > 0 && (
                            <div className="text-[10px] font-mono-nums text-amber-200/90 truncate">
                              {formatHeldCoreSummary(mon.heldCores)}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setPendingShopOffer(null)}
                  className="text-xs text-slate-300 underline"
                >
                  Cancel selection
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {/* Free Post-Wave Reward Row */}
                {run.freeOffers.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display text-sm font-bold text-emerald-300">
                        Pick 1 Free Reward
                      </span>
                      <span className="text-[11px] font-mono-nums text-slate-400">
                        {run.freeRewardClaimed ? 'Claimed' : '1 remaining'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      {run.freeOffers.map((offer) => {
                        const disabled = run.freeRewardClaimed || offer.sold;
                        const ownedInfo = formatOfferOwnedInfo(offer);
                        const evoHints = getEvoItemHints(offer.itemId, run.party);
                        const hasReadyHint = Boolean(evoHints?.some((h) => h.status === 'ready'));
                        const hasDirectHint = Boolean(evoHints?.some((h) => h.status === 'direct'));
                        const topHint = evoHints?.[0];
                        const extraHints = evoHints && evoHints.length > 1 ? evoHints.length - 1 : 0;
                        const fullHintTitle = evoHints && evoHints.length > 0
                          ? evoHints
                              .map((h) =>
                                h.status === 'ready'
                                  ? `Ready: ${h.monName} → ${h.targetName}`
                                  : h.status === 'direct'
                                  ? `${h.monName} → ${h.targetName} (needs ${h.missingReasons.join(', ')})`
                                  : `Later: ${h.monName} → ${h.viaName} → ${h.targetName}`
                              )
                              .join('\n')
                          : undefined;
                        return (
                          <button
                            key={offer.id}
                            disabled={disabled}
                            onClick={() => {
                              if (offer.targetNeeded && run.party.length > 1) {
                                setPendingShopOffer({ offer, isFree: true });
                              } else {
                                onBuyOffer(offer, 0, true);
                              }
                            }}
                            className={`p-2 rounded-lg border text-left transition-colors flex flex-col justify-between gap-1 ${
                              offer.sold
                                ? 'bg-emerald-500/10 border-emerald-400/60 opacity-80'
                                : run.freeRewardClaimed
                                ? 'bg-[#070B12]/40 border-[#228DB8] opacity-35'
                                : hasReadyHint
                                ? 'bg-emerald-500/10 border-2 border-emerald-400 hover:border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
                                : hasDirectHint
                                ? 'bg-[#0B1B2E] border-2 border-cyan-400/80 hover:border-cyan-300'
                                : 'bg-[#070B12] border-emerald-500/50 hover:border-emerald-400'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <ItemTypeIcon category={offer.category} itemId={offer.itemId} className="w-3.5 h-3.5 shrink-0" />
                                  <span className="font-display text-sm font-bold truncate" style={{ color: RARITY_COLORS[offer.rarity] }}>
                                    {offer.name}
                                  </span>
                                </span>
                                <span className="text-[10px] font-mono-nums text-slate-400 uppercase shrink-0">{offer.rarity}</span>
                              </div>
                              <p className="text-xs text-slate-300 mt-0.5 leading-snug">{offer.description}</p>
                              {ownedInfo && (
                                <p className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${ownedInfo.className}`}>
                                  {ownedInfo.text}
                                </p>
                              )}
                              {evoHints !== null && (
                                <p
                                  title={fullHintTitle}
                                  className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${
                                    !topHint
                                      ? 'text-slate-500'
                                      : topHint.status === 'ready'
                                      ? 'text-emerald-300 font-semibold'
                                      : topHint.status === 'direct'
                                      ? 'text-cyan-300'
                                      : 'text-violet-300'
                                  }`}
                                >
                                  {!topHint
                                    ? 'No match in party'
                                    : topHint.status === 'ready'
                                    ? `Ready: ${topHint.monName} → ${topHint.targetName}${extraHints > 0 ? ` (+${extraHints})` : ''}`
                                    : topHint.status === 'direct'
                                    ? `${topHint.monName} → ${topHint.targetName} (${topHint.missingReasons.join(', ')})${extraHints > 0 ? ` (+${extraHints})` : ''}`
                                    : `Later (${topHint.monName} line): ${topHint.viaName} → ${topHint.targetName} (Lv.${topHint.minLevel})${extraHints > 0 ? ` (+${extraHints})` : ''}`}
                                </p>
                              )}
                            </div>
                            <div className="text-xs font-mono-nums text-emerald-400 font-semibold">
                              {offer.sold ? 'Claimed' : 'Free'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bonus Shop (Spend Bits) */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display text-sm font-bold text-white">
                      Bonus Shop
                    </span>
                    <span className="text-[11px] font-mono-nums text-slate-400">
                      Spend Bits for extra items
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {run.shopOffers.map((offer) => {
                      const cannotAfford = run.bits < offer.cost || offer.sold;
                      const ownedInfo = formatOfferOwnedInfo(offer);
                      const evoHints = getEvoItemHints(offer.itemId, run.party);
                      const hasReadyHint = Boolean(evoHints?.some((h) => h.status === 'ready'));
                      const hasDirectHint = Boolean(evoHints?.some((h) => h.status === 'direct'));
                      const topHint = evoHints?.[0];
                      const extraHints = evoHints && evoHints.length > 1 ? evoHints.length - 1 : 0;
                      const fullHintTitle = evoHints && evoHints.length > 0
                        ? evoHints
                            .map((h) =>
                              h.status === 'ready'
                                ? `Ready: ${h.monName} → ${h.targetName}`
                                : h.status === 'direct'
                                ? `${h.monName} → ${h.targetName} (needs ${h.missingReasons.join(', ')})`
                                : `Later: ${h.monName} → ${h.viaName} → ${h.targetName}`
                            )
                            .join('\n')
                        : undefined;
                      return (
                        <button
                          key={offer.id}
                          disabled={cannotAfford}
                          onClick={() => {
                            if (offer.targetNeeded && run.party.length > 1) {
                              setPendingShopOffer({ offer, isFree: false });
                            } else {
                              onBuyOffer(offer, 0, false);
                            }
                          }}
                          className={`p-2 rounded-lg border text-left transition-colors flex flex-col justify-between gap-1 ${
                            offer.sold
                              ? 'bg-[#070B12]/40 border-[#228DB8] opacity-40'
                              : hasReadyHint
                              ? 'bg-emerald-500/10 border-2 border-emerald-400 hover:border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.18)] disabled:opacity-45'
                              : hasDirectHint
                              ? 'bg-[#0B1B2E] border-2 border-cyan-400/80 hover:border-cyan-300 disabled:opacity-45'
                              : 'bg-[#070B12] border-[#228DB8] hover:border-cyan-300 disabled:opacity-45'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 min-w-0">
                                <ItemTypeIcon category={offer.category} itemId={offer.itemId} className="w-3.5 h-3.5 shrink-0" />
                                <span className="font-display text-sm font-bold truncate" style={{ color: RARITY_COLORS[offer.rarity] }}>
                                  {offer.name}
                                </span>
                              </span>
                              <span className="text-[11px] font-mono-nums text-slate-400 uppercase shrink-0">{offer.rarity}</span>
                            </div>
                            <p className="text-xs text-slate-300 mt-0.5 leading-snug">{offer.description}</p>
                            {ownedInfo && (
                              <p className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${ownedInfo.className}`}>
                                {ownedInfo.text}
                              </p>
                            )}
                            {evoHints !== null && (
                              <p
                                title={fullHintTitle}
                                className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${
                                  !topHint
                                    ? 'text-slate-500'
                                    : topHint.status === 'ready'
                                    ? 'text-emerald-300 font-semibold'
                                    : topHint.status === 'direct'
                                    ? 'text-cyan-300'
                                    : 'text-violet-300'
                                }`}
                              >
                                {!topHint
                                  ? 'No match in party'
                                  : topHint.status === 'ready'
                                  ? `Ready: ${topHint.monName} → ${topHint.targetName}${extraHints > 0 ? ` (+${extraHints})` : ''}`
                                  : topHint.status === 'direct'
                                  ? `${topHint.monName} → ${topHint.targetName} (${topHint.missingReasons.join(', ')})${extraHints > 0 ? ` (+${extraHints})` : ''}`
                                  : `Later (${topHint.monName} line): ${topHint.viaName} → ${topHint.targetName} (Lv.${topHint.minLevel})${extraHints > 0 ? ` (+${extraHints})` : ''}`}
                              </p>
                            )}
                          </div>
                          <div className="text-xs font-mono-nums text-amber-400 font-semibold">
                            {offer.sold ? 'Purchased' : `${offer.cost} Bits`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Quick party evolution strip inside shop */}
            <div className="mt-2.5 pt-2 border-t-2 border-[#228DB8]">
              <div className="text-xs text-slate-400 mb-1">Manage Party Digivolution & Degenerate</div>
              <div className="flex flex-wrap gap-1.5">
                {run.party.map((mon, idx) => {
                  const mSp = SPECIES[mon.speciesId];
                  const canEvo = hasAnyAvailableEvo(mon, run.bag, meta);
                  return (
                    <button
                      key={mon.uid}
                      onClick={() => setEvoIdx(idx)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                        canEvo
                          ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                          : 'bg-[#070B12] border-[#228DB8] text-slate-200 hover:border-cyan-300'
                      }`}
                    >
                      <span>{mSp.name} Lv.{mon.level}</span>
                      {canEvo && <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Biome Selector Modal */}
      {run.phase === 'BIOME_SELECT' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-2 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-xl bg-[#0D1626] border-2 border-[#228DB8] p-3">
            <div className="flex items-center gap-2 mb-0.5">
              <Compass className="w-5 h-5 text-amber-400" />
              <h2 className="font-display text-xl font-bold text-white">Choose Next Sector</h2>
            </div>
            <p className="text-xs text-slate-400 mb-2">Your Zone Map lets you pick the next Digital World biome.</p>
            <div className={`grid grid-cols-1 gap-2 ${run.biomeChoices.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
              {run.biomeChoices.map((bId) => {
                const b = BIOMES[bId];
                return (
                  <button
                    key={bId}
                    onClick={() => onSelectBiome(bId)}
                    className="group relative h-36 rounded-lg overflow-hidden border-2 border-[#228DB8] hover:border-cyan-300 text-left transition-colors"
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-300"
                      style={{ backgroundImage: `url(${b.image}), ${b.fallbackGradient}` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                    <div className="relative h-full p-2.5 flex flex-col justify-end">
                      <div className="text-[10px] font-mono-nums uppercase tracking-wider text-cyan-300">
                        {b.ambientElement} Sector
                      </div>
                      <div className="font-display text-lg font-bold text-white leading-tight">{b.name}</div>
                      <div className="text-xs text-slate-200 leading-snug">{b.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Scan Capture Celebration Modal */}
      {newlyCaptured && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 bg-black/80 backdrop-blur-sm">
          <div
            className={`w-full rounded-xl bg-[#0D1626] border border-amber-400/70 p-3 text-center shadow-[0_0_48px_rgba(245,158,11,0.28)] anim-capture-pop max-h-[92vh] flex flex-col overflow-hidden ${
              swapMode ? 'max-w-xl' : 'max-w-sm'
            }`}
          >
            {swapMode && newlyCaptured.capturedMon ? (
              <>
                <div className="text-[11px] font-mono-nums uppercase tracking-widest text-amber-300 shrink-0">
                  Party Full (6/6) · Choose Replacement
                </div>
                <h3 className="font-display text-lg font-bold text-white leading-tight mt-0.5 shrink-0">
                  Swap in {newlyCaptured.name}
                  {newlyCaptured.variantTier > 0 && (
                    <span className="ml-1.5 text-amber-300 text-sm">★{newlyCaptured.variantTier}</span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-300 mb-2 shrink-0">
                  Lv.{newlyCaptured.level} · {newlyCaptured.stage} · {ATTRIBUTE_STYLE[newlyCaptured.attribute].label} · {newlyCaptured.element}. Any held cores move to {newlyCaptured.name}.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 min-h-0 flex-1 overflow-y-auto pr-1 text-left">
                  {run.party.map((mon, idx) => {
                    const mSp = SPECIES[mon.speciesId] ?? SPECIES.agumon;
                    const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                    return (
                      <button
                        key={mon.uid}
                        onClick={() => onSwapCaptured(idx)}
                        className="flex items-center gap-2 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] hover:border-cyan-300 transition-colors text-left"
                      >
                        <DigimonSprite
                          speciesId={mon.speciesId}
                          size={44}
                          variantTier={mon.variantTier}
                          spriteMode={meta.settings.spriteMode}
                          mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                          customSprites={customSprites}
                        />
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="flex items-baseline justify-between gap-1">
                            <span className="font-display text-sm font-bold text-white truncate">
                              {mSp.name}
                              {mon.variantTier > 0 && (
                                <span className="ml-1 text-amber-300 font-mono-nums text-[11px]">★{mon.variantTier}</span>
                              )}
                            </span>
                            {idx === run.activeIdx && (
                              <span className="text-[10px] font-mono-nums text-emerald-300 shrink-0">Active</span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono-nums text-slate-300 truncate">
                            Lv.{mon.level} · {mSp.stage} · <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                          </div>
                          <div className="text-[10px] font-mono-nums text-slate-400 truncate">
                            HP {mon.hp}/{mon.maxHp} · SP {mon.sp}/{mon.maxSp}
                          </div>
                          {mon.heldCores.length > 0 && (
                            <div className="text-[10px] font-mono-nums text-amber-200/90 truncate">
                              Cores ×{mon.heldCores.length} (transfers)
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSwapMode(false)}
                    className="flex-1 py-2 rounded-lg border-2 border-[#228DB8] text-slate-200 text-xs font-semibold hover:border-cyan-300 hover:text-white transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={onDismissCaptured}
                    className="flex-1 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-slate-200 text-xs font-semibold hover:border-slate-400 hover:text-white transition-colors"
                  >
                    Keep Current Party
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-[11px] font-mono-nums uppercase tracking-widest" style={{ color: newlyCaptured.discColor }}>
                  {newlyCaptured.discName} · Scan Complete
                </div>
                <h3 className="font-display text-2xl font-bold text-white leading-tight mt-0.5">
                  {newlyCaptured.name}
                  {newlyCaptured.variantTier > 0 && (
                    <span className="ml-1.5 text-amber-300 text-base">★{newlyCaptured.variantTier}</span>
                  )}
                </h3>
                <div className="text-[11px] font-mono-nums text-slate-300">
                  Lv.{newlyCaptured.level} · {newlyCaptured.stage} ·{' '}
                  <span style={{ color: ATTRIBUTE_STYLE[newlyCaptured.attribute].color }}>
                    {ATTRIBUTE_STYLE[newlyCaptured.attribute].label}
                  </span>{' '}
                  · <span style={{ color: ELEMENT_COLOR[newlyCaptured.element] }}>{newlyCaptured.element}</span>
                </div>

                {/* Animated spotlight & scan rings */}
                <div className="relative h-36 flex items-center justify-center my-2">
                  <div
                    className="absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-2 anim-capture-ring pointer-events-none"
                    style={{ borderColor: newlyCaptured.discColor }}
                  />
                  <div
                    className="absolute left-1/2 top-1/2 w-24 h-24 rounded-full border border-amber-300 anim-capture-ring-delayed pointer-events-none"
                  />
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full blur-2xl opacity-35 pointer-events-none"
                    style={{ backgroundColor: newlyCaptured.discColor }}
                  />
                  <DigimonSprite
                    speciesId={newlyCaptured.speciesId}
                    size={112}
                    variantTier={newlyCaptured.variantTier}
                    spriteMode={meta.settings.spriteMode}
                    mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                    customSprites={customSprites}
                  />
                </div>

                <div className="text-xs font-semibold text-emerald-300">
                  {newlyCaptured.joinedParty
                    ? `${newlyCaptured.name} joined your party!`
                    : 'Party full (6/6) — swap it in or keep your party.'}
                </div>

                {(newlyCaptured.newStarterUnlocked || newlyCaptured.newVariantUnlocked) && (
                  <div className="mt-1.5 flex items-center justify-center gap-2 text-[11px] font-mono-nums">
                    {newlyCaptured.newStarterUnlocked && (
                      <span className="text-amber-300 font-semibold">New Starter Unlocked</span>
                    )}
                    {newlyCaptured.newStarterUnlocked && newlyCaptured.newVariantUnlocked && (
                      <span className="text-slate-500">·</span>
                    )}
                    {newlyCaptured.newVariantUnlocked && (
                      <span className="text-sky-300 font-semibold">
                        Variant ★{newlyCaptured.variantTier} Unlocked
                      </span>
                    )}
                  </div>
                )}

                {/* Scan progress jump */}
                <div className="mt-2.5 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-left">
                  <div className="flex items-center justify-between text-[10px] font-mono-nums text-slate-300 mb-1">
                    <span>Scan Data</span>
                    <span className="text-emerald-300">
                      {newlyCaptured.scanPctBefore}% → {newlyCaptured.scanPctAfter}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0D1626] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${Math.min(100, newlyCaptured.scanPctAfter)}%` }}
                    />
                  </div>
                </div>

                {!newlyCaptured.joinedParty && newlyCaptured.capturedMon ? (
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      onClick={() => setSwapMode(true)}
                      className="flex-1 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 font-display font-bold text-sm hover:bg-[#FF9442] transition-colors"
                    >
                      Swap into Party
                    </button>
                    <button
                      onClick={onDismissCaptured}
                      className="flex-1 py-2 rounded-lg border-2 border-[#228DB8] bg-[#070B12] text-slate-200 font-semibold text-xs hover:border-slate-400 hover:text-white transition-colors"
                    >
                      Keep Party
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={onDismissCaptured}
                    className="mt-2.5 w-full py-2 rounded-lg bg-[#FF7A1A] text-slate-950 font-display font-bold text-sm hover:bg-[#FF9442] transition-colors"
                  >
                    Continue
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Newly Hatched Eggs Banner */}
      {run.newlyHatched.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-xl bg-[#0D1626] border border-amber-400/60 p-3">
            <div className="flex items-center gap-2 text-amber-400 mb-2 shrink-0">
              <Egg className="w-5 h-5" />
              <h3 className="font-display text-lg font-bold">
                Digi-Egg{run.newlyHatched.length > 1 ? 's' : ''} Hatched! ({run.newlyHatched.length})
              </h3>
            </div>
            <div className="space-y-1.5 min-h-0 flex-1 overflow-y-auto pr-1">
              {run.newlyHatched.map((h) => {
                const sp = SPECIES[h.speciesId];
                if (!sp) return null;
                return (
                  <div key={h.eggId} className="flex items-center gap-2.5 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                    <DigimonSprite speciesId={sp.id} size={48} variantTier={h.variantTier} spriteMode={meta.settings.spriteMode} mirrorBaseUrl={meta.settings.mirrorBaseUrl} customSprites={customSprites} />
                    <div>
                      <div className="font-display text-sm font-bold text-white">{sp.name}</div>
                      <div className="text-xs text-slate-300 font-mono-nums">
                        {h.rarity.toUpperCase()} · +{h.candyGained} Data
                        {h.unlockedNew ? ' · Unlocked!' : ''}
                      </div>
                      {h.eggMoveUnlocked && (
                        <div className="text-xs text-sky-300">Egg Move: {MOVES[h.eggMoveUnlocked]?.name}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={onDismissHatched}
              className="mt-2.5 w-full py-2 rounded-lg bg-[#FF7A1A] text-slate-950 font-semibold text-sm hover:bg-[#FF9442] shrink-0"
            >
              Continue Run
            </button>
          </div>
        </div>
      )}

      {/* Run End Summary */}
      {run.phase === 'RUN_END' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl bg-[#0D1626] border-2 border-[#228DB8] p-3 text-center">
            <Shield className={`w-9 h-9 mx-auto mb-1 ${run.victory ? 'text-amber-400' : 'text-rose-400'}`} />
            <h2 className="font-display text-2xl font-bold text-white">
              {run.victory ? 'Digital World Cleared' : 'Run Defeated'}
            </h2>
            <p className="text-sm text-slate-300 mt-0.5">
              Reached Wave {run.wave} in {run.mode === 'classic' ? 'Classic' : 'Endless'} Mode
            </p>
            <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2 border-t-2 border-[#228DB8] font-mono-nums text-xs">
              <div>
                <div className="text-slate-400">Waves</div>
                <div className="text-white text-base font-bold">{run.wavesCleared}</div>
              </div>
              <div>
                <div className="text-slate-400">Scanned</div>
                <div className="text-emerald-400 text-base font-bold">{run.capturedCount}</div>
              </div>
              <div>
                <div className="text-slate-400">Bits</div>
                <div className="text-amber-400 text-base font-bold">{run.bits}</div>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={onExitToTitle}
                className="flex-1 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-sm font-semibold text-white hover:border-cyan-300"
              >
                Title Hub
              </button>
              <button
                onClick={onRestartRun}
                className="flex-1 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 text-sm font-semibold hover:bg-[#FF9442]"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evolution & Degenerate Modal */}
      {evoIdx !== null && run.party[evoIdx] && (
        <EvoModal
          mon={run.party[evoIdx]}
          bag={run.bag}
          meta={meta}
          customSprites={customSprites}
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
    </div>
  );
};
