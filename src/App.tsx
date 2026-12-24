import { useCallback, useEffect, useRef, useState } from 'react';
import { BattleView } from './components/BattleView';
import { FieldGuideView } from './components/FieldGuideView';
import { GachaView } from './components/GachaView';
import { SelectedStarterConfig, StarterSelectView } from './components/StarterSelectView';
import { SpriteManagerView } from './components/SpriteManagerView';
import { TitleView } from './components/TitleView';
import { AppToast, ToastStack } from './components/ToastStack';
import { BIOMES } from './data/biomes';
import { INITIAL_BAG, rollShopOffers, SCAN_DISC_INFO, VOUCHER_LABELS } from './data/items';
import { MOVES } from './data/moves';
import { getMoveVfx, VfxShake } from './data/moveVfx';
import { SPECIES } from './data/species';
import { playSfx, setAudioMuted } from './engine/audio';
import {
  applyDamageWithBossShields,
  applyDegenerate,
  applyDigivolution,
  applyEggHatch,
  calcScanChance,
  calculateTeamLuck,
  canCaptureEnemy,
  chooseEnemyMove,
  checkStatusAction,
  computeStats,
  countCore,
  createInstance,
  EMPTY_STAGES,
  getEvolutionUnlockStatus,
  getLockedBranchParents,
  getSpawnDurationMs as computeSpawnDurationMs,
  getStageMultiplier,
  grantExp,
  grantLevels,
  recalcInstanceVitals,
  processStatusEndOfTurn,
  resolveMove,
  spawnWaveEncounter,
  uid,
} from './engine/battleEngine';
import {
  CustomSpriteOverride,
  loadActiveRun,
  loadAllCustomSprites,
  loadMetaSave,
  saveActiveRun,
  saveMetaSave,
} from './engine/storage';
import {
  AppScreen,
  BiomeId,
  DamagePopup,
  EvolutionRule,
  EvoRevealInfo,
  GameMode,
  HatchResult,
  MetaSave,
  MoveDef,
  MoveVfxEvent,
  RunState,
  ScanDiscTier,
  CapturedInfo,
  ShopOffer,
  SpriteAnimState,
  VoucherTier,
} from './types/game';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('TITLE');
  const [meta, setMeta] = useState<MetaSave>(() => loadMetaSave());
  const [run, setRun] = useState<RunState | null>(() => loadActiveRun());
  const [customSprites, setCustomSprites] = useState<Record<string, CustomSpriteOverride>>({});

  const [playerAnim, setPlayerAnim] = useState<SpriteAnimState>('idle');
  const [enemyAnim, setEnemyAnim] = useState<SpriteAnimState>('idle');
  const [vfxEvents, setVfxEvents] = useState<MoveVfxEvent[]>([]);
  const [arenaShake, setArenaShake] = useState<VfxShake>('none');
  const [bossBanner, setBossBanner] = useState<{
    title: string;
    subtitle: string;
    detail?: string;
    isFinal: boolean;
    kind?: 'boss' | 'tamer';
  } | null>(null);
  const [shieldBreakPulse, setShieldBreakPulse] = useState(false);
  const [popups, setPopups] = useState<DamagePopup[]>([]);
  const [scanDiscThrowing, setScanDiscThrowing] = useState(false);
  const [newlyCaptured, setNewlyCaptured] = useState<CapturedInfo | null>(null);
  const [evoReveal, setEvoReveal] = useState<EvoRevealInfo | null>(null);
  const [evoRequest, setEvoRequest] = useState<{ monUid: string; tab: 'evolve' | 'moves'; nonce: number } | null>(null);
  const [toasts, setToasts] = useState<AppToast[]>([]);

  const timersRef = useRef<number[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());
  const playerSpawnTimerRef = useRef<number | null>(null);
  const enemySpawnTimerRef = useRef<number | null>(null);
  const gachaReturnScreenRef = useRef<AppScreen>('TITLE');
  const runRef = useRef<RunState | null>(run);
  const metaRef = useRef<MetaSave>(meta);
  const lastSavedRunRef = useRef<RunState | null>(null);
  runRef.current = run;
  metaRef.current = meta;

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<AppToast, 'id'>) => {
      const id = uid('toast');
      setToasts((prev) => {
        const next = [...prev, { ...toast, id }];
        if (next.length > 4) {
          const dropped = next.shift();
          if (dropped) {
            const oldTimer = toastTimersRef.current.get(dropped.id);
            if (oldTimer !== undefined) {
              window.clearTimeout(oldTimer);
              toastTimersRef.current.delete(dropped.id);
            }
          }
        }
        return next;
      });
      const timer = window.setTimeout(() => {
        toastTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4600);
      toastTimersRef.current.set(id, timer);
    },
    []
  );

  const pushBranchUnlockToast = useCallback(
    (speciesId: string) => {
      const parents = getLockedBranchParents(speciesId);
      if (parents.length === 0) return;
      const targetSp = SPECIES[speciesId];
      if (!targetSp) return;
      const parentNames = parents
        .map((id) => SPECIES[id]?.name)
        .filter((n): n is string => Boolean(n));
      const preview = parentNames.slice(0, 2).join(', ');
      const extra = parentNames.length > 2 ? ` +${parentNames.length - 2}` : '';
      pushToast({
        kind: 'evo_unlock',
        title: 'Branch Unlocked',
        message: targetSp.name,
        subtitle: parentNames.length > 0 ? `For ${preview}${extra}` : 'Available to digivolve',
        accentColor: '#34d399',
        speciesId,
      });
    },
    [pushToast]
  );

  const pushStarterUnlockToast = useCallback(
    (speciesId: string) => {
      const targetSp = SPECIES[speciesId];
      if (!targetSp) return;
      pushToast({
        kind: 'starter_unlock',
        title: 'Starter Unlocked',
        message: targetSp.name,
        subtitle: 'Added to Starter Select',
        accentColor: '#22d3ee',
        speciesId,
      });
    },
    [pushToast]
  );

  const pushVoucherToast = useCallback(
    (tier: VoucherTier, reason: string) => {
      const info = VOUCHER_LABELS[tier];
      pushToast({
        kind: 'voucher',
        title: 'Voucher Granted',
        message: `${info.name} ×1`,
        subtitle: reason,
        accentColor: info.color,
      });
    },
    [pushToast]
  );

  const pushMoveLearnedToast = useCallback(
    (speciesId: string, moveIds: string[], monUid?: string) => {
      if (moveIds.length === 0) return;
      const sp = SPECIES[speciesId];
      if (!sp) return;
      const names = moveIds.map((id) => MOVES[id]?.name ?? id).join(', ');
      pushToast({
        kind: 'move_learned',
        title: moveIds.length > 1 ? 'New Moves Learned' : 'New Move Learned',
        message: sp.name,
        subtitle: names,
        accentColor: '#38bdf8',
        speciesId,
        monUid,
      });
    },
    [pushToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const getSpawnDurationMs = useCallback(() => {
    return computeSpawnDurationMs(metaRef.current.settings.battleSpeed || 1);
  }, []);

  const triggerPlayerSpawn = useCallback((afterMs?: () => void) => {
    if (playerSpawnTimerRef.current !== null) {
      window.clearTimeout(playerSpawnTimerRef.current);
      playerSpawnTimerRef.current = null;
    }
    setPlayerAnim('spawn');
    const dur = getSpawnDurationMs();
    playerSpawnTimerRef.current = window.setTimeout(() => {
      playerSpawnTimerRef.current = null;
      setPlayerAnim('idle');
      afterMs?.();
    }, dur + 30);
  }, [getSpawnDurationMs]);

  const triggerEnemySpawn = useCallback(() => {
    if (enemySpawnTimerRef.current !== null) {
      window.clearTimeout(enemySpawnTimerRef.current);
      enemySpawnTimerRef.current = null;
    }
    setEnemyAnim('spawn');
    const dur = getSpawnDurationMs();
    enemySpawnTimerRef.current = window.setTimeout(() => {
      enemySpawnTimerRef.current = null;
      setEnemyAnim('idle');
    }, dur + 30);
  }, [getSpawnDurationMs]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const speed = metaRef.current.settings.battleSpeed || 1;
    const id = window.setTimeout(fn, Math.max(80, Math.round(ms / speed)));
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    setAudioMuted(meta.settings.muted);
    saveMetaSave(meta);
  }, [meta]);

  useEffect(() => {
    const prev = lastSavedRunRef.current;
    if (prev && run) {
      const keys = Object.keys(run) as (keyof RunState)[];
      const onlyMenuChanged =
        prev.activeMenu !== run.activeMenu &&
        keys.length === Object.keys(prev).length &&
        keys.every((k) => k === 'activeMenu' || prev[k] === run[k]);
      if (onlyMenuChanged) {
        lastSavedRunRef.current = run;
        return;
      }
    }
    lastSavedRunRef.current = run;
    saveActiveRun(run);
  }, [run]);

  const refreshCustomSprites = useCallback(async () => {
    const loaded = await loadAllCustomSprites();
    setCustomSprites(loaded);
  }, []);

  useEffect(() => {
    refreshCustomSprites();
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      if (playerSpawnTimerRef.current !== null) clearTimeout(playerSpawnTimerRef.current);
      if (enemySpawnTimerRef.current !== null) clearTimeout(enemySpawnTimerRef.current);
    };
  }, [refreshCustomSprites]);

  const pushPopup = useCallback((target: 'player' | 'enemy', text: string, tone: DamagePopup['tone']) => {
    const id = uid('pop');
    setPopups((prev) => [...prev, { id, target, text, tone }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  }, []);

  const triggerShake = useCallback((level: VfxShake) => {
    if (level === 'none') return;
    setArenaShake(level);
    const ms = level === 'heavy' ? 440 : level === 'medium' ? 340 : 260;
    const id = window.setTimeout(() => setArenaShake('none'), ms);
    timersRef.current.push(id);
  }, []);

  const triggerVfx = useCallback(
    (
      moveId: string,
      actor: 'player' | 'enemy',
      target: 'player' | 'enemy',
      kind: MoveVfxEvent['kind'],
      hit: boolean,
      crit: boolean
    ) => {
      const speed = metaRef.current.settings.battleSpeed || 1;
      const spec = getMoveVfx(moveId);
      const id = uid('vfx');
      setVfxEvents((prev) => [...prev, { id, moveId, actor, target, kind, hit, crit, speed }]);
      const cleanMs = Math.max(260, Math.round((spec.durationMs + 220) / speed));
      const tid = window.setTimeout(() => {
        setVfxEvents((prev) => prev.filter((e) => e.id !== id));
      }, cleanMs);
      timersRef.current.push(tid);
      return spec;
    },
    []
  );

  const appendLog = useCallback((state: RunState, msg: string): RunState => ({
    ...state,
    battleLog: [...state.battleLog.slice(-16), msg],
  }), []);

  const handleToggleMute = useCallback(() => {
    setMeta((prev) => ({
      ...prev,
      settings: { ...prev.settings, muted: !prev.settings.muted },
    }));
  }, []);

  const handleCycleSpeed = useCallback(() => {
    playSfx('cursor');
    setMeta((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        battleSpeed: prev.settings.battleSpeed === 1 ? 2 : prev.settings.battleSpeed === 2 ? 4 : 1,
      },
    }));
  }, []);

  const startNewRun = useCallback((squad: SelectedStarterConfig[], mode: GameMode) => {
    playSfx('confirm');
    const party = squad.map((cfg) =>
      createInstance(cfg.speciesId, 5, {
        variantTier: cfg.variantTier,
        extraMoves: cfg.selectedEggMove ? [cfg.selectedEggMove] : undefined,
      })
    );
    const biomeId: BiomeId = 'file_forest';
    const { enemy, tamer } = spawnWaveEncounter(1, biomeId, mode);
    const enemySp = SPECIES[enemy.speciesId];

    const newRun: RunState = {
      mode,
      wave: 1,
      biomeId,
      hasZoneMap: false,
      bits: 180,
      luckBonus: 0,
      expShareCount: 0,
      expAllCount: 0,
      party,
      activeIdx: 0,
      enemy,
      enemyTamer: tamer,
      bag: { ...INITIAL_BAG },
      shopOffers: [],
      freeOffers: [],
      freeRewardClaimed: false,
      rerollCost: 80,
      rerollCount: 0,
      freeRerolls: 0,
      phase: 'PLAYER_CHOICE',
      battleLog: [`Entered ${BIOMES[biomeId].name}. A wild ${enemySp.name} appeared!`],
      biomeChoices: [],
      pendingEvoUids: [],
      newlyHatched: [],
      wavesCleared: 0,
      faintedCount: 0,
      capturedCount: 0,
      victory: false,
      activeMenu: 'main',
    };

    setMeta((prev) => {
      const seen = prev.seenSpecies.includes(enemy.speciesId)
        ? prev.seenSpecies
        : [...prev.seenSpecies, enemy.speciesId];
      return { ...prev, totalRuns: prev.totalRuns + 1, seenSpecies: seen };
    });
    setRun(newRun);
    triggerPlayerSpawn();
    triggerEnemySpawn();
    setScreen('BATTLE');
  }, [triggerEnemySpawn, triggerPlayerSpawn]);

  const finishWaveVictory = useCallback((baseRun: RunState, captured = false) => {
    const enemySp = SPECIES[baseRun.enemy.speciesId] ?? SPECIES.agumon;
    const isBoss = baseRun.wave % 10 === 0;
    const bitMagnetStacks = baseRun.party.reduce((acc, m) => acc + countCore(m, 'bit_magnet'), 0);
    const bitMagnetMult = 1 + bitMagnetStacks * 0.25;
    const bitReward = Math.round((75 + baseRun.wave * 24) * (isBoss ? 2.45 : baseRun.enemyTamer ? 1.6 : 1) * bitMagnetMult);
    const expReward = Math.round((68 + baseRun.enemy.level * 22 + baseRun.wave * 8) * (isBoss ? 1.7 : baseRun.enemyTamer ? 1.45 : 1.15));
    const scanGain = captured ? 100 : isBoss ? 40 : 25;

    const benchShare = Math.min(1, 0.6 + (baseRun.expShareCount ?? 0) * 0.1);
    const expAllMult = 1 + (baseRun.expAllCount ?? 0) * 0.2;
    let nextParty = baseRun.party.map((mon, idx) => {
      const share = idx === baseRun.activeIdx ? 1 : benchShare;
      const chipBonus = 1 + countCore(mon, 'exp_chip') * 0.35;
      const catchUp = mon.level < baseRun.enemy.level ? 1 + Math.min(0.8, (baseRun.enemy.level - mon.level) * 0.12) : 1;
      const gained = mon.hp > 0 ? Math.round(expReward * share * chipBonus * catchUp * expAllMult) : 0;
      const res = grantExp(mon, gained);
      if (res.newMoves.length > 0) {
        pushMoveLearnedToast(res.mon.speciesId, res.newMoves, res.mon.uid);
      }
      let updated = res.mon;
      // Drain Core heal on active KO
      if (idx === baseRun.activeIdx && updated.hp > 0) {
        const drainStacks = countCore(updated, 'drain_core');
        if (drainStacks > 0) {
          updated = {
            ...updated,
            hp: Math.min(updated.maxHp, updated.hp + Math.round(updated.maxHp * 0.1 * drainStacks)),
          };
        }
      }
      return updated;
    });

    // Clear volatile stat stages between waves and slightly recover SP
    nextParty = nextParty.map((m) => ({
      ...m,
      statStages: { ...EMPTY_STAGES },
      sp: m.hp > 0 ? Math.min(m.maxSp, m.sp + 2) : m.sp,
    }));

    // Queue celebratory toasts outside the setMeta updater so StrictMode won't duplicate them
    const prevMetaSnap = metaRef.current;
    const prevScanSnap = prevMetaSnap.scanProgress[enemySp.id] ?? 0;
    const nextScanSnap = prevScanSnap + scanGain;
    if (enemySp.isStarterCandidate !== false && nextScanSnap >= 100 && !prevMetaSnap.unlockedStarters.includes(enemySp.id)) {
      pushStarterUnlockToast(enemySp.id);
      if (prevScanSnap < 100) {
        pushBranchUnlockToast(enemySp.id);
      }
    }
    if (baseRun.wave % 10 === 0) {
      pushVoucherToast('plus', `Wave ${baseRun.wave} Milestone`);
    } else if (baseRun.wave % 5 === 0) {
      pushVoucherToast('common', `Wave ${baseRun.wave} Milestone`);
    }
    if (baseRun.wave % 50 === 0) {
      pushVoucherToast('premium', `Wave ${baseRun.wave} Milestone`);
    }
    if (baseRun.mode === 'classic' && baseRun.wave === 100) {
      pushVoucherToast('gold', 'Classic Clear Reward');
    }
    const readyEggsSnap = prevMetaSnap.eggs.filter((e) => e.wavesRemaining - 1 <= 0);
    if (readyEggsSnap.length > 0) {
      const unlockedSet = new Set(prevMetaSnap.unlockedStarters);
      if (nextScanSnap >= 100) unlockedSet.add(enemySp.id);
      for (const egg of readyEggsSnap) {
        const eggScan = egg.speciesId === enemySp.id ? nextScanSnap : prevMetaSnap.scanProgress[egg.speciesId] ?? 0;
        if (!unlockedSet.has(egg.speciesId) && eggScan < 100) {
          unlockedSet.add(egg.speciesId);
          pushBranchUnlockToast(egg.speciesId);
        }
      }
    }

    // Update meta: scan data, vouchers, eggs, best wave
    let newlyHatched: HatchResult[] = [];
    setMeta((prev) => {
      const prevScan = prev.scanProgress[enemySp.id] ?? 0;
      const nextScan = prevScan + scanGain;
      const unlockedStarters =
        enemySp.isStarterCandidate !== false && nextScan >= 100 && !prev.unlockedStarters.includes(enemySp.id)
          ? [...prev.unlockedStarters, enemySp.id]
          : prev.unlockedStarters;
      const seenSpecies = prev.seenSpecies.includes(enemySp.id)
        ? prev.seenSpecies
        : [...prev.seenSpecies, enemySp.id];
      const unlockedVariants = { ...prev.unlockedVariants };
      if (captured && baseRun.enemy.variantTier > 0) {
        const existingVars = unlockedVariants[enemySp.id] ?? [];
        if (!existingVars.includes(baseRun.enemy.variantTier)) {
          unlockedVariants[enemySp.id] = [...existingVars, baseRun.enemy.variantTier];
        }
      }

      const vouchers = { ...prev.vouchers };
      if (baseRun.wave % 10 === 0) vouchers.plus += 1;
      else if (baseRun.wave % 5 === 0) vouchers.common += 1;
      if (baseRun.wave % 50 === 0) vouchers.premium += 1;

      const tickedEggs = prev.eggs.map((e) => ({ ...e, wavesRemaining: e.wavesRemaining - 1 }));
      const ready = tickedEggs.filter((e) => e.wavesRemaining <= 0);
      let updatedMeta: MetaSave = {
        ...prev,
        unlockedStarters,
        unlockedVariants,
        seenSpecies,
        scanProgress: { ...prev.scanProgress, [enemySp.id]: nextScan },
        vouchers,
        eggs: tickedEggs.filter((e) => e.wavesRemaining > 0),
        totalScans: prev.totalScans + (captured ? 1 : 0),
        bestWaveClassic:
          baseRun.mode === 'classic' ? Math.max(prev.bestWaveClassic, baseRun.wave) : prev.bestWaveClassic,
        bestWaveEndless:
          baseRun.mode === 'endless' ? Math.max(prev.bestWaveEndless, baseRun.wave) : prev.bestWaveEndless,
      };
      if (baseRun.mode === 'classic' && baseRun.wave === 100) {
        updatedMeta.classicClears += 1;
        updatedMeta.vouchers.gold += 1;
      }
      const hatched: HatchResult[] = [];
      for (const egg of ready) {
        const res = applyEggHatch(egg, updatedMeta);
        updatedMeta = res.meta;
        hatched.push(res.result);
      }
      newlyHatched = hatched;
      if (hatched.length > 0) {
        setRun((r) => (r ? { ...r, newlyHatched: [...r.newlyHatched, ...hatched] } : r));
      }
      return updatedMeta;
    });

    if (baseRun.mode === 'classic' && baseRun.wave >= 100) {
      playSfx('victory');
      setRun({
        ...baseRun,
        party: nextParty,
        bits: baseRun.bits + bitReward,
        wavesCleared: baseRun.wavesCleared + 1,
        capturedCount: baseRun.capturedCount + (captured ? 1 : 0),
        victory: true,
        phase: 'RUN_END',
        newlyHatched,
        battleLog: [...baseRun.battleLog, `Victory! Cleared Wave 100!`],
      });
      return;
    }

    const luck = calculateTeamLuck(nextParty, baseRun.luckBonus);
    const expShareCount = baseRun.expShareCount ?? 0;
    const hasFainted = nextParty.some((m) => m.hp <= 0);
    const hasStatus = nextParty.some((m) => m.hp > 0 && Boolean(m.status));
    const bossMinRarity: 'great' | 'ultra' | undefined = isBoss
      ? baseRun.wave >= 30
        ? 'ultra'
        : 'great'
      : undefined;
    const freeOffers = rollShopOffers(baseRun.wave, luck, baseRun.hasZoneMap, 3, expShareCount, bossMinRarity, hasFainted, hasStatus).map((offer) => ({
      ...offer,
      id: `free_${offer.id}`,
      cost: 0,
    }));
    const offers = rollShopOffers(baseRun.wave, luck, baseRun.hasZoneMap, 4, expShareCount, undefined, hasFainted, hasStatus);

    playSfx(captured ? 'capture' : 'victory');
    setRun({
      ...baseRun,
      party: nextParty,
      bits: baseRun.bits + bitReward,
      shopOffers: offers,
      freeOffers,
      freeRewardClaimed: false,
      rerollCost: Math.round(70 + baseRun.wave * 8),
      rerollCount: 0,
      wavesCleared: baseRun.wavesCleared + 1,
      capturedCount: baseRun.capturedCount + (captured ? 1 : 0),
      phase: 'SHOP',
      activeMenu: 'main',
      newlyHatched,
      battleLog: [
        ...baseRun.battleLog,
        `${captured ? 'Scanned' : 'Defeated'} ${enemySp.name}! +${bitReward} Bits · +${expReward} EXP · +${scanGain}% Scan.`,
      ],
    });
  }, [pushBranchUnlockToast, pushMoveLearnedToast, pushStarterUnlockToast, pushVoucherToast]);

  const handlePlayerDefeat = useCallback((state: RunState) => {
    const alive = state.party.some((m) => m.hp > 0);
    playSfx('faint');
    setPlayerAnim('faint');
    schedule(() => {
      if (alive) {
        setRun((cur) =>
          cur ? { ...cur, phase: 'FORCE_SWITCH', activeMenu: 'switch', faintedCount: cur.faintedCount + 1 } : cur
        );
      } else {
        setMeta((prev) => ({
          ...prev,
          bestWaveClassic:
            state.mode === 'classic' ? Math.max(prev.bestWaveClassic, state.wave) : prev.bestWaveClassic,
          bestWaveEndless:
            state.mode === 'endless' ? Math.max(prev.bestWaveEndless, state.wave) : prev.bestWaveEndless,
        }));
        setRun((cur) =>
          cur ? { ...cur, phase: 'RUN_END', victory: false, battleLog: [...cur.battleLog, 'Your entire squad was defeated.'] } : cur
        );
      }
    }, 520);
  }, [schedule]);

  const commitActionResult = useCallback(
    (
      state: RunState,
      actor: 'player' | 'enemy',
      move: MoveDef,
      res: ReturnType<typeof resolveMove>
    ): { next: RunState; ko: boolean } => {
      const attacker = actor === 'player' ? state.party[state.activeIdx] : state.enemy;
      const defender = actor === 'player' ? state.enemy : state.party[state.activeIdx];
      const atkSp = SPECIES[attacker.speciesId] ?? SPECIES.agumon;
      const defSp = SPECIES[defender.speciesId] ?? SPECIES.agumon;
      const foeSide: 'player' | 'enemy' = actor === 'player' ? 'enemy' : 'player';

      const nextAttacker = { ...attacker, sp: Math.max(0, attacker.sp - move.spCost) };
      const nextDefender = { ...defender };
      let msg = `${atkSp.name} used ${move.name}.`;

      if (!res.hit) {
        playSfx('miss');
        pushPopup(foeSide, 'MISS', 'miss');
        msg += ' It missed!';
      } else if (move.category === 'status') {
        if (res.healed > 0) {
          nextAttacker.hp = Math.min(nextAttacker.maxHp, nextAttacker.hp + res.healed);
          playSfx('heal');
          pushPopup(actor, `+${res.healed}`, 'heal');
          msg += ` Restored ${res.healed} HP.`;
        }
        if (move.buff) {
          const isDebuff = move.buffTarget === 'enemy';
          const targetObj = isDebuff ? nextDefender : nextAttacker;
          targetObj.statStages = { ...targetObj.statStages };
          for (const [k, delta] of Object.entries(move.buff)) {
            const key = k as keyof typeof targetObj.statStages;
            targetObj.statStages[key] = Math.max(-4, Math.min(4, targetObj.statStages[key] + (delta ?? 0)));
          }
          playSfx('confirm');
          pushPopup(isDebuff ? foeSide : actor, res.buffNotes.join(' '), 'status');
          msg += ` ${res.buffNotes.join(', ')}.`;
        }
      } else {
        const shieldRes =
          actor === 'player'
            ? applyDamageWithBossShields(nextDefender, res.damage)
            : { hp: Math.max(0, nextDefender.hp - res.damage), bossShieldsBroken: nextDefender.bossShieldsBroken ?? 0, shieldBroken: false };
        nextDefender.hp = shieldRes.hp;
        if (nextDefender.bossShieldsMax) {
          nextDefender.bossShieldsBroken = shieldRes.bossShieldsBroken;
        }
        const effTag = res.effectiveness >= 1.25 ? 'weak' : res.effectiveness <= 0.85 ? 'resist' : 'damage';
        const isWeakPlus = res.effectiveness >= 1.6;
        const isResistPlus = res.effectiveness <= 0.65;
        if (shieldRes.shieldBroken) {
          playSfx('shield_break');
          triggerShake('heavy');
          setShieldBreakPulse(true);
          const sid = window.setTimeout(() => setShieldBreakPulse(false), 600);
          timersRef.current.push(sid);
          pushPopup(foeSide, 'SHIELD BREAK!', 'crit');
          msg += ` ${defSp.name}'s barrier shattered!`;
        } else {
          playSfx(res.crit ? 'crit' : res.effectiveness >= 1.25 ? 'weak' : res.effectiveness <= 0.85 ? 'resist' : 'hit');
          const baseText = res.crit ? `${res.damage}!` : String(res.damage);
          const popText = isWeakPlus
            ? `${baseText} Weak+`
            : isResistPlus
            ? `${baseText} Resist+`
            : baseText;
          pushPopup(
            foeSide,
            popText,
            res.crit ? 'crit' : effTag
          );
        }
        if (res.crit) msg += ' Critical hit!';
        if (isWeakPlus) msg += ' Weak+ (double effective)!';
        else if (res.effectiveness >= 1.25) msg += ' Super effective!';
        else if (isResistPlus) msg += ' Resist+ (heavily resisted).';
        else if (res.effectiveness <= 0.85) msg += ' Resisted.';
        // Being hit wakes a sleeping Digimon before its next action.
        // Only successful damaging moves reach this branch; misses do not wake the target.
        if (nextDefender.status === 'sleep') {
          nextDefender.status = null;
          nextDefender.statusTurns = 0;
          msg += ` ${defSp.name} woke up!`;
        }
        if (res.statusApplied && nextDefender.hp > 0) {
          nextDefender.status = res.statusApplied;
          nextDefender.statusTurns = 3;
          msg += ` ${defSp.name} is afflicted with ${res.statusApplied}!`;
        }
        if (res.healed > 0 && nextAttacker.hp > 0) {
          nextAttacker.hp = Math.min(nextAttacker.maxHp, nextAttacker.hp + res.healed);
          pushPopup(actor, `+${res.healed}`, 'heal');
          msg += ` Restored ${res.healed} HP.`;
        }
        if (move.buff) {
          const isDebuff = move.buffTarget === 'enemy';
          if (!isDebuff || nextDefender.hp > 0) {
            const targetObj = isDebuff ? nextDefender : nextAttacker;
            targetObj.statStages = { ...targetObj.statStages };
            for (const [k, delta] of Object.entries(move.buff)) {
              const key = k as keyof typeof targetObj.statStages;
              targetObj.statStages[key] = Math.max(-4, Math.min(4, targetObj.statStages[key] + (delta ?? 0)));
            }
            pushPopup(isDebuff ? foeSide : actor, res.buffNotes.join(' '), 'status');
            msg += ` ${res.buffNotes.join(', ')}.`;
          }
        }
      }

      const nextParty = [...state.party];
      let nextEnemy = state.enemy;
      if (actor === 'player') {
        nextParty[state.activeIdx] = nextAttacker;
        nextEnemy = nextDefender;
      } else {
        nextEnemy = nextAttacker;
        nextParty[state.activeIdx] = nextDefender;
      }

      const ko = nextDefender.hp <= 0;
      return {
        next: appendLog({ ...state, party: nextParty, enemy: nextEnemy }, msg),
        ko,
      };
    },
    [appendLog, pushPopup, triggerShake]
  );

  const handleEnemyKoSequence = useCallback(
    (next: RunState) => {
      setEnemyAnim('faint');
      schedule(() => {
        if (next.enemyTamer && next.enemyTamer.activeIdx + 1 < next.enemyTamer.team.length) {
          const nextIdx = next.enemyTamer.activeIdx + 1;
          const nextTeam = [...next.enemyTamer.team];
          nextTeam[next.enemyTamer.activeIdx] = { ...next.enemy, hp: 0 };
          const incoming = nextTeam[nextIdx];
          const midExp = Math.round(45 + next.enemy.level * 18 + next.wave * 6);
          const nextParty = next.party.map((m, i) => {
            if (m.hp <= 0) return m;
            const benchShare = Math.min(1, 0.6 + (next.expShareCount ?? 0) * 0.1);
            const expAllMult = 1 + (next.expAllCount ?? 0) * 0.2;
            const share = i === next.activeIdx ? 1 : benchShare;
            const chipBonus = 1 + countCore(m, 'exp_chip') * 0.35;
            const res = grantExp(m, Math.round(midExp * share * chipBonus * expAllMult));
            if (res.newMoves.length > 0) {
              pushMoveLearnedToast(res.mon.speciesId, res.newMoves, res.mon.uid);
            }
            return res.mon;
          });
          triggerEnemySpawn();
          setRun(
            appendLog(
              {
                ...next,
                party: nextParty,
                enemy: incoming,
                enemyTamer: { ...next.enemyTamer, team: nextTeam, activeIdx: nextIdx },
                phase: 'PLAYER_CHOICE',
              },
              `+${midExp} EXP! ${next.enemyTamer.name} sent out ${SPECIES[incoming.speciesId].name}!`
            )
          );
        } else {
          finishWaveVictory(next, false);
        }
      }, 480);
    },
    [appendLog, finishWaveVictory, pushMoveLearnedToast, schedule, triggerEnemySpawn]
  );

  const performMoveAnimated = useCallback(
    (
      state: RunState,
      actor: 'player' | 'enemy',
      move: MoveDef,
      onComplete: (next: RunState, ko: boolean, actorFainted: boolean) => void
    ) => {
      const attacker = actor === 'player' ? state.party[state.activeIdx] : state.enemy;
      const defender = actor === 'player' ? state.enemy : state.party[state.activeIdx];
      const foeSide: 'player' | 'enemy' = actor === 'player' ? 'enemy' : 'player';
      const setActorAnim = actor === 'player' ? setPlayerAnim : setEnemyAnim;
      const setFoeAnim = actor === 'player' ? setEnemyAnim : setPlayerAnim;
      const atkSp = SPECIES[attacker.speciesId] ?? SPECIES.agumon;

      const applyEndOfTurnStatus = (current: RunState) => {
        const currentMon = actor === 'player' ? current.party[current.activeIdx] : current.enemy;
        const result = processStatusEndOfTurn(currentMon);
        let next = current;

        if (result.mon !== currentMon) {
          if (actor === 'player') {
            const party = [...current.party];
            party[current.activeIdx] = result.mon;
            next = { ...current, party };
          } else {
            next = { ...current, enemy: result.mon };
          }
        }

        const statusName = currentMon.status;
        const statusMessages: string[] = [];
        if (result.damage > 0) {
          playSfx('hit');
          pushPopup(actor, `-${result.damage}`, 'damage');
          statusMessages.push(`${atkSp.name} took ${result.damage} damage from ${statusName}.`);
        }
        if (result.expired && statusName) {
          statusMessages.push(`${atkSp.name} recovered from ${statusName}.`);
        }
        if (statusMessages.length > 0) {
          next = appendLog(next, statusMessages.join(' '));
        }

        return { next, fainted: result.mon.hp <= 0 };
      };

      // Check action-preventing statuses before spending SP or playing the move animation.
      const statusCheck = checkStatusAction(attacker);
      if (!statusCheck.canAct) {
        const condition =
          statusCheck.reason === 'sleep'
            ? 'is asleep'
            : statusCheck.reason === 'freeze'
            ? 'is frozen'
            : 'is paralyzed';
        const skipped = appendLog(state, `${atkSp.name} ${condition} and cannot act.`);
        const { next, fainted } = applyEndOfTurnStatus(skipped);
        setActorAnim('idle');
        setRun(next);
        schedule(() => onComplete(next, false, fainted), 220);
        return;
      }

      const res = resolveMove(attacker, defender, move, actor === 'enemy');
      const isSelfHeal = move.category === 'status' && Boolean(move.healRatio);
      const isSelfBuff = move.category === 'status' && !isSelfHeal && move.buffTarget !== 'enemy';
      const isDebuff = move.category === 'status' && move.buffTarget === 'enemy';
      const vfxKind: MoveVfxEvent['kind'] = isSelfHeal
        ? 'heal'
        : isSelfBuff
        ? 'buff'
        : isDebuff
        ? 'debuff'
        : 'attack';

      const spec = triggerVfx(
        move.id,
        actor,
        isSelfHeal || isSelfBuff ? actor : foeSide,
        vfxKind,
        res.hit,
        res.crit
      );

      // Set appropriate actor motion: buff/heal stay in place, ranged casts in place, melee lunges!
      if (isSelfHeal) {
        setActorAnim('heal');
      } else if (isSelfBuff) {
        setActorAnim('buff');
      } else if (spec.actorMotion === 'lunge') {
        setActorAnim(actor === 'player' ? 'attack-right' : 'attack-left');
      } else {
        setActorAnim(actor === 'player' ? 'cast-right' : 'cast-left');
      }

      const impactDelay = Math.max(160, spec.impactMs);
      const settleDelay = Math.max(300, spec.durationMs - impactDelay + 80);

      schedule(() => {
        if (!isSelfHeal && !isSelfBuff && res.hit) {
          setFoeAnim('hit');
          const shakeLevel: VfxShake =
            res.crit && spec.shake === 'light'
              ? 'medium'
              : res.crit && spec.shake === 'medium'
              ? 'heavy'
              : spec.shake;
          triggerShake(shakeLevel);
        }
        const { next: actionNext, ko } = commitActionResult(state, actor, move, res);
        const { next, fainted } = applyEndOfTurnStatus(actionNext);
        setRun(next);

        schedule(() => {
          setActorAnim('idle');
          if (!ko) setFoeAnim('idle');
          onComplete(next, ko, fainted);
        }, settleDelay);
      }, impactDelay);
    },
    [appendLog, commitActionResult, pushPopup, schedule, triggerShake, triggerVfx]
  );

  const handleEnemyTurnAfterAction = useCallback(
    (state: RunState) => {
      const eMove = chooseEnemyMove(state.enemy, state.party[state.activeIdx]);
      performMoveAnimated(state, 'enemy', eMove, (next, ko, actorFainted) => {
        if (actorFainted) {
          if (next.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(next);
          else handlePlayerDefeat(next);
        } else if (ko) {
          handlePlayerDefeat(next);
        } else {
          setPlayerAnim('idle');
          setEnemyAnim('idle');
          setRun((cur) => (cur ? { ...cur, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : cur));
        }
      });
    },
    [handleEnemyKoSequence, handlePlayerDefeat, performMoveAnimated]
  );

  const handleSelectMove = useCallback(
    (move: MoveDef) => {
      const cur = runRef.current;
      if (!cur || cur.phase !== 'PLAYER_CHOICE') return;
      const p = cur.party[cur.activeIdx];
      if (move.spCost > p.sp) return;

      setRun({ ...cur, phase: 'TURN_EXECUTION', activeMenu: 'main' });

      const eMove = chooseEnemyMove(cur.enemy, p);
      const pSpd = computeStats(p).spd * getStageMultiplier(p.statStages.spd);
      const eSpd = computeStats(cur.enemy).spd * getStageMultiplier(cur.enemy.statStages.spd);
      const pPrio = move.priority ?? 0;
      const ePrio = eMove.priority ?? 0;
      const playerFirst = pPrio !== ePrio ? pPrio > ePrio : pSpd >= eSpd;

      if (playerFirst) {
        performMoveAnimated(cur, 'player', move, (afterPlayer, ko, actorFainted) => {
          if (ko) {
            if (afterPlayer.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterPlayer);
            else handlePlayerDefeat(afterPlayer);
          } else if (actorFainted) {
            handlePlayerDefeat(afterPlayer);
          } else {
            handleEnemyTurnAfterAction(afterPlayer);
          }
        });
      } else {
        performMoveAnimated(cur, 'enemy', eMove, (afterEnemy, ko, actorFainted) => {
          if (actorFainted) {
            if (afterEnemy.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterEnemy);
            else handlePlayerDefeat(afterEnemy);
          } else if (ko) {
            handlePlayerDefeat(afterEnemy);
          } else {
            performMoveAnimated(afterEnemy, 'player', move, (afterPlayer, eKo, playerFainted) => {
              if (eKo) {
                if (afterPlayer.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterPlayer);
                else handlePlayerDefeat(afterPlayer);
              } else if (playerFainted) {
                handlePlayerDefeat(afterPlayer);
              } else {
                setPlayerAnim('idle');
                setEnemyAnim('idle');
                setRun((st) => (st ? { ...st, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : st));
              }
            });
          }
        });
      }
    },
    [handleEnemyKoSequence, handleEnemyTurnAfterAction, handlePlayerDefeat, performMoveAnimated]
  );

  const handleSwitchMon = useCallback(
    (idx: number) => {
      const cur = runRef.current;
      if (!cur || idx === cur.activeIdx || cur.party[idx].hp <= 0) return;
      const incoming = SPECIES[cur.party[idx].speciesId];
      playSfx('confirm');
      const next: RunState = appendLog(
        { ...cur, activeIdx: idx, activeMenu: 'main' },
        `Sent out ${incoming.name}!`
      );
      if (cur.phase === 'FORCE_SWITCH') {
        setRun({ ...next, phase: 'PLAYER_CHOICE' });
        triggerPlayerSpawn();
      } else {
        setRun({ ...next, phase: 'TURN_EXECUTION' });
        triggerPlayerSpawn(() => handleEnemyTurnAfterAction(next));
      }
    },
    [appendLog, handleEnemyTurnAfterAction, triggerPlayerSpawn]
  );

  const handleThrowDisc = useCallback(
    (tier: ScanDiscTier) => {
      const cur = runRef.current;
      if (!cur || cur.phase !== 'PLAYER_CHOICE' || cur.bag[tier] <= 0 || cur.enemyTamer || !canCaptureEnemy(cur.enemy)) return;
      const nextBag = { ...cur.bag, [tier]: cur.bag[tier] - 1 };
      const chance = calcScanChance(cur.enemy, tier);
      const sp = SPECIES[cur.enemy.speciesId];
      setScanDiscThrowing(true);
      playSfx('scan');
      const afterThrow = appendLog({ ...cur, bag: nextBag, phase: 'TURN_EXECUTION', activeMenu: 'main' }, `Threw ${SCAN_DISC_INFO[tier].name} at ${sp.name}...`);
      setRun(afterThrow);

      schedule(() => {
        setScanDiscThrowing(false);
        if (Math.random() <= chance) {
          const capturedMon = recalcInstanceVitals({ ...cur.enemy, status: null, statStages: { ...EMPTY_STAGES } }, true);
          capturedMon.hp = Math.max(1, Math.round(capturedMon.maxHp * 0.5));
          const joinedParty = cur.party.length < 6;
          const nextParty = joinedParty ? [...cur.party, capturedMon] : cur.party;
          const prevMeta = metaRef.current;
          const scanPctBefore = prevMeta.scanProgress[sp.id] ?? 0;
          const scanPctAfter = scanPctBefore + 100;
          const newStarterUnlocked = sp.isStarterCandidate !== false && scanPctAfter >= 100 && !prevMeta.unlockedStarters.includes(sp.id);
          const newVariantUnlocked =
            cur.enemy.variantTier > 0 && !(prevMeta.unlockedVariants[sp.id] ?? []).includes(cur.enemy.variantTier);
          const discInfo = SCAN_DISC_INFO[tier];

          setEnemyAnim('evo');
          pushPopup('enemy', 'SCANNED!', 'weak');
          playSfx('capture');

          const logged = appendLog(
            { ...afterThrow, party: nextParty },
            joinedParty
              ? `Scan complete! ${sp.name} joined your party.`
              : sp.isStarterCandidate === false
              ? `Scan complete! ${sp.name} data recorded.`
              : `Scan complete! ${sp.name} uploaded to Starter Data.`
          );

          schedule(() => {
            setNewlyCaptured({
              speciesId: sp.id,
              name: sp.name,
              level: cur.enemy.level,
              stage: sp.stage,
              attribute: sp.attribute,
              element: sp.element,
              variantTier: cur.enemy.variantTier,
              joinedParty,
              newStarterUnlocked,
              newVariantUnlocked,
              scanPctBefore,
              scanPctAfter,
              discName: discInfo.name,
              discColor: discInfo.color,
              capturedMon: !joinedParty ? capturedMon : undefined,
            });
            setEnemyAnim('idle');
            finishWaveVictory(logged, true);
          }, 520);
        } else {
          pushPopup('enemy', 'RESIST', 'miss');
          const failed = appendLog(afterThrow, `${sp.name} broke free from the scan!`);
          setRun(failed);
          schedule(() => handleEnemyTurnAfterAction(failed), 320);
        }
      }, 760);
    },
    [appendLog, finishWaveVictory, handleEnemyTurnAfterAction, pushPopup, schedule]
  );

  const handleSwapCaptured = useCallback(
    (replaceIdx: number) => {
      const cur = runRef.current;
      const incomingRaw = newlyCaptured?.capturedMon;
      if (!cur || !incomingRaw) return;
      if (replaceIdx < 0 || replaceIdx >= cur.party.length) return;

      const outgoing = cur.party[replaceIdx];
      const outSp = SPECIES[outgoing.speciesId];
      const inSp = SPECIES[incomingRaw.speciesId];
      const transferredCores = outgoing.heldCores.length > 0 ? [...outgoing.heldCores] : [];
      const incoming = recalcInstanceVitals(
        {
          ...incomingRaw,
          heldCores: transferredCores,
        },
        false
      );
      incoming.hp = Math.max(1, Math.min(incoming.maxHp, incomingRaw.hp));
      incoming.sp = incoming.maxSp;

      const nextParty = [...cur.party];
      nextParty[replaceIdx] = incoming;
      const coreNote =
        transferredCores.length > 0
          ? ` (moved ${transferredCores.length} held core${transferredCores.length > 1 ? 's' : ''})`
          : '';
      const nextRun = appendLog(
        { ...cur, party: nextParty },
        `Swapped ${outSp?.name ?? 'Digimon'} out for ${inSp?.name ?? 'Digimon'}${coreNote}.`
      );
      runRef.current = nextRun;
      setRun(nextRun);
      playSfx('confirm');
      setNewlyCaptured(null);
    },
    [appendLog, newlyCaptured]
  );

  const handleBuyOffer = useCallback((offer: ShopOffer, targetIdx = 0, isFree = false) => {
    const cur = runRef.current;
    if (!cur || offer.sold) return;
    if (isFree) {
      if (cur.freeRewardClaimed) return;
    } else if (cur.bits < offer.cost) {
      return;
    }
    let nextBag = { ...cur.bag };
    const nextParty = [...cur.party];
    const targetMon = nextParty[targetIdx];
    const isLivingHeal =
      offer.itemId === 'mini_hp_disk' ||
      offer.itemId === 'hp_disk' ||
      offer.itemId === 'super_hp_disk' ||
      offer.itemId === 'sp_disk';
    if (isLivingHeal && (!targetMon || targetMon.hp <= 0)) return;
    if (offer.itemId === 'revive_disk' && (!targetMon || targetMon.hp > 0)) return;
    if (offer.itemId === 'rare_candy' && (!targetMon || targetMon.level >= targetMon.aptitude)) return;
    if (offer.itemId === 'rarer_candy' && !nextParty.some((m) => m.level < m.aptitude)) return;
    if (offer.itemId === 'panacea' && !nextParty.some((m) => m.hp > 0 && Boolean(m.status))) return;
    playSfx('buy');
    let hasZoneMap = cur.hasZoneMap;
    let luckBonus = cur.luckBonus;
    let expShareCount = cur.expShareCount ?? 0;
    let expAllCount = cur.expAllCount ?? 0;
    let freeRerolls = cur.freeRerolls ?? 0;

    switch (offer.itemId) {
      case 'mini_hp_disk':
        if (nextParty[targetIdx].hp <= 0) return;
        nextParty[targetIdx] = { ...nextParty[targetIdx], hp: Math.min(nextParty[targetIdx].maxHp, nextParty[targetIdx].hp + Math.round(nextParty[targetIdx].maxHp * 0.2)) };
        break;
      case 'mini_party_heal':
        for (let i = 0; i < nextParty.length; i++) {
          if (nextParty[i].hp > 0) {
            nextParty[i] = { ...nextParty[i], hp: Math.min(nextParty[i].maxHp, nextParty[i].hp + Math.round(nextParty[i].maxHp * 0.2)) };
          }
        }
        break;
      case 'hp_disk':
        if (nextParty[targetIdx].hp <= 0) return;
        nextParty[targetIdx] = { ...nextParty[targetIdx], hp: Math.min(nextParty[targetIdx].maxHp, nextParty[targetIdx].hp + Math.round(nextParty[targetIdx].maxHp * 0.5)) };
        break;
      case 'super_hp_disk':
        if (nextParty[targetIdx].hp <= 0) return;
        nextParty[targetIdx] = { ...nextParty[targetIdx], hp: nextParty[targetIdx].maxHp };
        break;
      case 'sp_disk':
        if (nextParty[targetIdx].hp <= 0) return;
        nextParty[targetIdx] = { ...nextParty[targetIdx], sp: nextParty[targetIdx].maxSp };
        break;
      case 'sp_mist':
        for (let i = 0; i < nextParty.length; i++) {
          if (nextParty[i].hp > 0) {
            nextParty[i] = { ...nextParty[i], sp: Math.min(nextParty[i].maxSp, nextParty[i].sp + Math.round(nextParty[i].maxSp * 0.4)) };
          }
        }
        break;
      case 'panacea':
        for (let i = 0; i < nextParty.length; i++) {
          if (nextParty[i].hp > 0 && nextParty[i].status) {
            nextParty[i] = { ...nextParty[i], status: null };
          }
        }
        break;
      case 'party_heal':
        for (let i = 0; i < nextParty.length; i++) {
          if (nextParty[i].hp > 0) {
            nextParty[i] = { ...nextParty[i], hp: nextParty[i].maxHp, sp: nextParty[i].maxSp, status: null };
          }
        }
        break;
      case 'party_revive_heal':
        for (let i = 0; i < nextParty.length; i++) {
          nextParty[i] = { ...nextParty[i], hp: nextParty[i].maxHp, sp: nextParty[i].maxSp, status: null };
        }
        break;
      case 'revive_disk':
        if (nextParty[targetIdx].hp > 0) return;
        nextParty[targetIdx] = { ...nextParty[targetIdx], hp: Math.max(1, Math.round(nextParty[targetIdx].maxHp * 0.5)) };
        break;
      case 'basic_disc_pack':
        nextBag.basic_disc += 3;
        break;
      case 'data_disc_pack':
        nextBag.data_disc += 2;
        break;
      case 'digi_disc_pack':
        nextBag.digi_disc += 1;
        break;
      case 'master_disc':
        nextBag.master_disc += 1;
        break;
      case 'zone_map':
        hasZoneMap = true;
        break;
      case 'luck_boost':
        luckBonus += 2;
        break;
      case 'reroll_pass':
        freeRerolls += 1;
        break;
      case 'rare_candy': {
        const res = grantLevels(nextParty[targetIdx], 1);
        nextParty[targetIdx] = res.mon;
        if (res.newMoves.length > 0) {
          pushMoveLearnedToast(res.mon.speciesId, res.newMoves, res.mon.uid);
        }
        break;
      }
      case 'rarer_candy':
        for (let i = 0; i < nextParty.length; i++) {
          const res = grantLevels(nextParty[i], 1);
          nextParty[i] = res.mon;
          if (res.newMoves.length > 0) {
            pushMoveLearnedToast(res.mon.speciesId, res.newMoves, res.mon.uid);
          }
        }
        break;
      case 'exp_share':
        expShareCount = Math.min(4, expShareCount + 1);
        break;
      case 'exp_all':
        expAllCount += 1;
        break;
      case 'aptitude_up':
        nextParty[targetIdx] = recalcInstanceVitals({
          ...nextParty[targetIdx],
          aptitude: Math.min(99, nextParty[targetIdx].aptitude + 10),
          talentBonus: nextParty[targetIdx].talentBonus + 5,
        });
        break;
      case 'sun_crest':
      case 'moon_crest':
      case 'holy_ring':
      case 'dark_core':
      case 'digi_egg_miracle':
        nextBag[offer.itemId] += 1;
        break;
      case 'voucher_common':
        setMeta((prev) => ({ ...prev, vouchers: { ...prev.vouchers, common: prev.vouchers.common + 1 } }));
        if (isFree) pushVoucherToast('common', 'Free Reward');
        break;
      case 'voucher_plus':
        setMeta((prev) => ({ ...prev, vouchers: { ...prev.vouchers, plus: prev.vouchers.plus + 1 } }));
        if (isFree) pushVoucherToast('plus', 'Free Reward');
        break;
      default:
        if (offer.coreId) {
          const updated = { ...nextParty[targetIdx], heldCores: [...nextParty[targetIdx].heldCores, offer.coreId] };
          nextParty[targetIdx] = recalcInstanceVitals(updated, true);
        }
        break;
    }

    setRun({
      ...cur,
      bits: isFree ? cur.bits : cur.bits - offer.cost,
      bag: nextBag,
      party: nextParty,
      hasZoneMap,
      luckBonus,
      expShareCount,
      expAllCount,
      freeRerolls,
      freeRewardClaimed: isFree ? true : cur.freeRewardClaimed,
      freeOffers: isFree
        ? cur.freeOffers.map((o) => (o.id === offer.id ? { ...o, sold: true } : o))
        : cur.freeOffers,
      shopOffers: isFree
        ? cur.shopOffers
        : cur.shopOffers.map((o) => (o.id === offer.id ? { ...o, sold: true } : o)),
    });
  }, [pushMoveLearnedToast, pushVoucherToast]);

  const handleRerollShop = useCallback(() => {
    const cur = runRef.current;
    if (!cur) return;
    const freeRerolls = cur.freeRerolls ?? 0;
    const useFree = freeRerolls > 0;
    if (!useFree && cur.bits < cur.rerollCost) return;
    playSfx('cursor');
    const luck = calculateTeamLuck(cur.party, cur.luckBonus);
    const expShareCount = cur.expShareCount ?? 0;
    const hasFainted = cur.party.some((m) => m.hp <= 0);
    const hasStatus = cur.party.some((m) => m.hp > 0 && Boolean(m.status));
    const bossMinRarity: 'great' | 'ultra' | undefined =
      cur.wave % 10 === 0 ? (cur.wave >= 30 ? 'ultra' : 'great') : undefined;
    setRun({
      ...cur,
      bits: useFree ? cur.bits : cur.bits - cur.rerollCost,
      freeRerolls: useFree ? freeRerolls - 1 : freeRerolls,
      freeOffers: cur.freeRewardClaimed
        ? cur.freeOffers
        : rollShopOffers(cur.wave, luck, cur.hasZoneMap, 3, expShareCount, bossMinRarity, hasFainted, hasStatus).map((offer) => ({
            ...offer,
            id: `free_${offer.id}`,
            cost: 0,
          })),
      shopOffers: rollShopOffers(cur.wave, luck, cur.hasZoneMap, 4, expShareCount, undefined, hasFainted, hasStatus),
      rerollCount: cur.rerollCount + 1,
      rerollCost: useFree ? cur.rerollCost : Math.round(cur.rerollCost * 1.45),
    });
  }, []);

  const spawnNextWave = useCallback(
    (baseRun: RunState, nextBiome: BiomeId) => {
      const nextWave = baseRun.wave + 1;
      const { enemy, tamer } = spawnWaveEncounter(nextWave, nextBiome, baseRun.mode);
      const sp = SPECIES[enemy.speciesId];
      const isBossWave = nextWave % 10 === 0;
      const isFinalBossWave = baseRun.mode === 'classic' && nextWave === 100;
      setMeta((prev) => ({
        ...prev,
        seenSpecies: prev.seenSpecies.includes(enemy.speciesId) ? prev.seenSpecies : [...prev.seenSpecies, enemy.speciesId],
      }));
      triggerEnemySpawn();
      if (isBossWave) {
        playSfx('boss_intro');
        setBossBanner({
          kind: 'boss',
          title: isFinalBossWave ? 'Final Boss Encounter' : `Zone Guardian · Wave ${nextWave}`,
          subtitle: sp.name,
          isFinal: isFinalBossWave,
        });
        const bid = window.setTimeout(() => setBossBanner(null), 2200);
        timersRef.current.push(bid);
      } else if (tamer) {
        playSfx('tamer_intro');
        setBossBanner({
          kind: 'tamer',
          title: `Tamer Challenge · Wave ${nextWave}`,
          subtitle: `${tamer.title} ${tamer.name}`,
          detail: `${tamer.team.length} Digimon · Scanning disabled`,
          isFinal: false,
        });
        const bid = window.setTimeout(() => setBossBanner(null), 2200);
        timersRef.current.push(bid);
      } else {
        setBossBanner(null);
      }
      setRun({
        ...baseRun,
        wave: nextWave,
        biomeId: nextBiome,
        enemy,
        enemyTamer: tamer,
        phase: 'PLAYER_CHOICE',
        activeMenu: 'main',
        battleLog: [
          isBossWave
            ? `Wave ${nextWave} — ${BIOMES[nextBiome].name}: ${isFinalBossWave ? 'Final Boss' : 'Zone Guardian'} ${sp.name} appeared!`
            : `Wave ${nextWave} — ${BIOMES[nextBiome].name}: ${tamer ? `${tamer.name} challenged you!` : `A wild ${sp.name} appeared!`}`,
        ],
      });
    },
    [triggerEnemySpawn]
  );

  const handleContinueFromShop = useCallback(() => {
    const cur = runRef.current;
    if (!cur) return;
    playSfx('confirm');
    const biomeShift = cur.wave % 10 === 0;
    if (biomeShift) {
      const currentBiome = BIOMES[cur.biomeId];
      if (cur.hasZoneMap && currentBiome.nextBiomes.length > 1) {
        setRun({ ...cur, phase: 'BIOME_SELECT', biomeChoices: currentBiome.nextBiomes });
        return;
      }
      const nextBiome = currentBiome.nextBiomes[Math.floor(Math.random() * currentBiome.nextBiomes.length)];
      spawnNextWave(cur, nextBiome);
      return;
    }
    spawnNextWave(cur, cur.biomeId);
  }, [spawnNextWave]);

  const handleDigivolve = useCallback(
    (partyIdx: number, rule: EvolutionRule) => {
      const cur = runRef.current;
      if (!cur) return;
      const beforeMon = cur.party[partyIdx];
      if (!beforeMon) return;
      if (!getEvolutionUnlockStatus(beforeMon.speciesId, rule.targetId, metaRef.current).unlocked) return;
      const beforeStats = computeStats(beforeMon);
      const targetSp = SPECIES[rule.targetId];
      const oldName = SPECIES[beforeMon.speciesId].name;
      const { mon, bag } = applyDigivolution(beforeMon, rule, cur.bag);
      const afterStats = computeStats(mon);
      const newMoveIds = mon.learnedMoveIds.filter((id) => !beforeMon.learnedMoveIds.includes(id));
      const nextParty = [...cur.party];
      nextParty[partyIdx] = mon;
      playSfx('evo');
      if (partyIdx === cur.activeIdx) {
        setPlayerAnim('evo');
        schedule(() => setPlayerAnim('idle'), 820);
      }
      setMeta((prev) => ({
        ...prev,
        seenSpecies: prev.seenSpecies.includes(rule.targetId) ? prev.seenSpecies : [...prev.seenSpecies, rule.targetId],
      }));
      setRun(appendLog({ ...cur, party: nextParty, bag }, `${oldName} digivolved into ${targetSp.name}!`));
      setEvoReveal({
        kind: 'digivolve',
        fromSpeciesId: beforeMon.speciesId,
        toSpeciesId: mon.speciesId,
        variantTier: mon.variantTier,
        fromLevel: beforeMon.level,
        toLevel: mon.level,
        fromAptitude: beforeMon.aptitude,
        toAptitude: mon.aptitude,
        fromTalent: beforeMon.talentBonus,
        toTalent: mon.talentBonus,
        beforeStats,
        afterStats,
        newMoveIds,
      });
    },
    [appendLog, schedule]
  );

  const handleDegenerate = useCallback(
    (partyIdx: number, targetId: string) => {
      const cur = runRef.current;
      if (!cur) return;
      const beforeMon = cur.party[partyIdx];
      const beforeStats = computeStats(beforeMon);
      const oldName = SPECIES[beforeMon.speciesId].name;
      const targetSp = SPECIES[targetId];
      const nextMon = applyDegenerate(beforeMon, targetId);
      const afterStats = computeStats(nextMon);
      const newMoveIds = nextMon.learnedMoveIds.filter((id) => !beforeMon.learnedMoveIds.includes(id));
      const nextParty = [...cur.party];
      nextParty[partyIdx] = nextMon;
      playSfx('evo');
      if (partyIdx === cur.activeIdx) {
        setPlayerAnim('evo');
        schedule(() => setPlayerAnim('idle'), 820);
      }
      setRun(
        appendLog(
          { ...cur, party: nextParty },
          `${oldName} degenerated to ${targetSp.name}! Aptitude raised to ${nextMon.aptitude}, Talent +${nextMon.talentBonus}%.`
        )
      );
      setEvoReveal({
        kind: 'degenerate',
        fromSpeciesId: beforeMon.speciesId,
        toSpeciesId: nextMon.speciesId,
        variantTier: nextMon.variantTier,
        fromLevel: beforeMon.level,
        toLevel: nextMon.level,
        fromAptitude: beforeMon.aptitude,
        toAptitude: nextMon.aptitude,
        fromTalent: beforeMon.talentBonus,
        toTalent: nextMon.talentBonus,
        beforeStats,
        afterStats,
        newMoveIds,
      });
    },
    [appendLog, schedule]
  );

  const handleReplaceMove = useCallback((partyIdx: number, slotIdx: number, moveId: string) => {
    const cur = runRef.current;
    if (!cur || !MOVES[moveId]) return;
    const party = [...cur.party];
    const mon = { ...party[partyIdx], moves: [...party[partyIdx].moves] };
    mon.moves[slotIdx] = { moveId };
    party[partyIdx] = mon;
    playSfx('confirm');
    setRun({ ...cur, party });
  }, []);

  const renderScreen = () => {
    if (screen === 'STARTER_SELECT') {
      return (
        <StarterSelectView
          meta={meta}
          customSprites={customSprites}
          onBack={() => setScreen('TITLE')}
          onStartRun={startNewRun}
        />
      );
    }

    if (screen === 'GACHA') {
      return (
        <GachaView
          meta={meta}
          customSprites={customSprites}
          onUpdateMeta={setMeta}
          onSpeciesUnlocked={pushBranchUnlockToast}
          onBack={() => setScreen(gachaReturnScreenRef.current)}
        />
      );
    }

    if (screen === 'FIELD_GUIDE') {
      return (
        <FieldGuideView
          meta={meta}
          activeRun={run}
          customSprites={customSprites}
          onImportSave={(m, r) => {
            setMeta(m);
            setRun(r);
          }}
          onBack={() => setScreen('TITLE')}
        />
      );
    }

    if (screen === 'SPRITE_MANAGER') {
      return (
        <SpriteManagerView
          meta={meta}
          customSprites={customSprites}
          onUpdateMeta={setMeta}
          onRefreshCustomSprites={refreshCustomSprites}
          onBack={() => setScreen('TITLE')}
        />
      );
    }

    if (screen === 'BATTLE' && run) {
      return (
        <BattleView
          run={run}
          meta={meta}
          customSprites={customSprites}
          playerAnim={playerAnim}
          enemyAnim={enemyAnim}
          vfxEvents={vfxEvents}
          arenaShake={arenaShake}
          bossBanner={bossBanner}
          shieldBreakPulse={shieldBreakPulse}
          popups={popups}
          scanDiscThrowing={scanDiscThrowing}
          newlyCaptured={newlyCaptured}
          onDismissCaptured={() => setNewlyCaptured(null)}
          onSwapCaptured={handleSwapCaptured}
          evoReveal={evoReveal}
          onDismissEvoReveal={() => setEvoReveal(null)}
          evoRequest={evoRequest}
          onConsumeEvoRequest={() => setEvoRequest(null)}
          onSelectMove={handleSelectMove}
          onSwitchMon={handleSwitchMon}
          onThrowDisc={handleThrowDisc}
          onSetMenu={(menu) => setRun((prev) => (prev ? { ...prev, activeMenu: menu } : prev))}
          onBuyOffer={handleBuyOffer}
          onRerollShop={handleRerollShop}
          onContinueFromShop={handleContinueFromShop}
          onSelectBiome={(biomeId) => {
            const cur = runRef.current;
            if (cur) spawnNextWave(cur, biomeId);
          }}
          onDigivolve={handleDigivolve}
          onDegenerate={handleDegenerate}
          onReplaceMove={handleReplaceMove}
          onCycleSpeed={handleCycleSpeed}
          onToggleMute={handleToggleMute}
          onDismissHatched={() => setRun((prev) => (prev ? { ...prev, newlyHatched: [] } : prev))}
          onExitToTitle={() => {
            setNewlyCaptured(null);
            setEvoReveal(null);
            setBossBanner(null);
            setScreen('TITLE');
          }}
          onRestartRun={() => {
            setNewlyCaptured(null);
            setEvoReveal(null);
            setBossBanner(null);
            setScreen('STARTER_SELECT');
          }}
        />
      );
    }

    return (
      <TitleView
        meta={meta}
        activeRun={run}
        customSprites={customSprites}
        onNewRun={() => setScreen('STARTER_SELECT')}
        onContinueRun={() => {
          setScreen('BATTLE');
          triggerPlayerSpawn();
          triggerEnemySpawn();
        }}
        onOpenGacha={() => {
          gachaReturnScreenRef.current = 'TITLE';
          setScreen('GACHA');
        }}
        onOpenFieldGuide={() => setScreen('FIELD_GUIDE')}
        onOpenSprites={() => setScreen('SPRITE_MANAGER')}
        onToggleMute={handleToggleMute}
      />
    );
  };

  return (
    <>
      {renderScreen()}
      <ToastStack
        toasts={toasts}
        settings={meta.settings}
        customSprites={customSprites}
        onDismiss={dismissToast}
        onToastClick={(toast) => {
          if (toast.kind === 'voucher') {
            dismissToast(toast.id);
            if (screen !== 'GACHA') {
              gachaReturnScreenRef.current = screen;
              setScreen('GACHA');
            }
          } else if (toast.kind === 'move_learned' && toast.monUid) {
            dismissToast(toast.id);
            const curRun = runRef.current;
            if (curRun && curRun.party.some((m) => m.uid === toast.monUid)) {
              if (screen !== 'BATTLE') setScreen('BATTLE');
              setEvoRequest({ monUid: toast.monUid, tab: 'moves', nonce: Date.now() });
            }
          }
        }}
      />
    </>
  );
}
