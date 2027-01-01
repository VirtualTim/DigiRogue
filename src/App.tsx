import { useCallback, useEffect, useRef, useState } from 'react';
import { BattleView } from './components/BattleView';
import { FieldGuideView } from './components/FieldGuideView';
import { GachaView } from './components/GachaView';
import { SelectedStarterConfig, StarterSelectView } from './components/StarterSelectView';
import { SettingsView } from './components/SettingsView';
import { SpriteManagerView } from './components/SpriteManagerView';
import { TitleView } from './components/TitleView';
import { AppToast, ToastStack } from './components/ToastStack';
import { TutorialModal } from './components/TutorialModal';
import { BIOMES } from './data/biomes';
import { EffectiveMove, rollCorruptionOffer } from './data/corruptions';
import { INITIAL_BAG, rollShopOffers, SCAN_DISC_INFO, VOUCHER_LABELS } from './data/items';
import { MoveId, MOVES } from './data/moves';
import { MOVE_VFX, MoveVfxId, VfxShake } from './data/moveVfx';
import { SPECIES, SpeciesId } from './data/species';
import { playSfx, setAudioMuted, setSfxVolume } from './engine/audio';
import { playMoveSfx } from './engine/moveSfx';
import { resolveBgmIntensity, resolveBgmTrack, setBgmIntensity, setBgmMuted, setBgmTrack, setBgmVolume, stopBgm, triggerBgmStinger } from './engine/bgm';
import {
  applyDamageWithBossShields,
  applyDegenerate,
  applyDigivolution,
  calcScanChance,
  calculateTeamLuck,
  canCaptureEnemy,
  chooseEnemyMove,
  chooseTamerForcedSwitch,
  chooseTamerSwitch,
  checkStatusAction,
  computeStats,
  createInstance,
  EMPTY_STAGES,
  getEvolutionUnlockStatus,
  getLockedBranchParents,
  getSpawnDurationMs as computeSpawnDurationMs,
  getStageMultiplier,
  grantPartyBattleExp,
  recalcInstanceVitals,
  processStatusEndOfTurn,
  resolveMove,
  spawnWaveEncounter,
  uid,
} from './engine/battleEngine';
import { applyCorruptionToMoveSlot, applyShopPurchase, computeWaveVictory } from './engine/runActions';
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
  EnemyTamer,
  EvolutionRule,
  EvoRevealInfo,
  GameMode,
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
  const [tamerIntro, setTamerIntro] = useState<{
    tamer: EnemyTamer;
    wave: number;
    nonce: number;
  } | null>(null);
  const [shieldBreakPulse, setShieldBreakPulse] = useState(false);
  const [popups, setPopups] = useState<DamagePopup[]>([]);
  const [scanDiscThrowing, setScanDiscThrowing] = useState(false);
  const [newlyCaptured, setNewlyCaptured] = useState<CapturedInfo | null>(null);
  const [evoReveal, setEvoReveal] = useState<EvoRevealInfo | null>(null);
  const [evoRequest, setEvoRequest] = useState<{ monUid: string; tab: 'evolve' | 'moves'; nonce: number } | null>(null);
  const [toasts, setToasts] = useState<AppToast[]>([]);

  const timersRef = useRef<Set<number>>(new Set());
  const toastTimersRef = useRef<Map<string, number>>(new Map());
  const playerSpawnTimerRef = useRef<number | null>(null);
  const enemySpawnTimerRef = useRef<number | null>(null);
  const bossBannerTimerRef = useRef<number | null>(null);
  const gachaReturnScreenRef = useRef<AppScreen>('TITLE');
  const runRef = useRef<RunState | null>(run);
  const metaRef = useRef<MetaSave>(meta);
  const lastSavedRunRef = useRef<RunState | null>(null);
  runRef.current = run;
  metaRef.current = meta;

  const commitRun = useCallback((next: RunState | null) => {
    runRef.current = next;
    setRun(next);
  }, []);

  const commitMeta = useCallback((next: MetaSave) => {
    metaRef.current = next;
    setMeta(next);
  }, []);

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
    (speciesId: SpeciesId) => {
      const parents = getLockedBranchParents(speciesId);
      if (parents.length === 0) return;
      const targetSp = SPECIES[speciesId];
      const parentNames = parents.map((id) => SPECIES[id].name);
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
    (speciesId: SpeciesId) => {
      const targetSp = SPECIES[speciesId];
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
    (tier: VoucherTier, reason: string, count = 1) => {
      const info = VOUCHER_LABELS[tier];
      pushToast({
        kind: 'voucher',
        title: 'Voucher Granted',
        message: `${info.name} ×${count}`,
        subtitle: reason,
        accentColor: info.color,
      });
    },
    [pushToast]
  );

  const pushMoveLearnedToast = useCallback(
    (speciesId: SpeciesId, moveIds: MoveId[], monUid?: string) => {
      if (moveIds.length === 0) return;
      const sp = SPECIES[speciesId];
      const names = moveIds.map((id) => MOVES[id].name).join(', ');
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

  const triggerEnemySpawn = useCallback((afterMs?: () => void) => {
    if (enemySpawnTimerRef.current !== null) {
      window.clearTimeout(enemySpawnTimerRef.current);
      enemySpawnTimerRef.current = null;
    }
    setEnemyAnim('spawn');
    const dur = getSpawnDurationMs();
    enemySpawnTimerRef.current = window.setTimeout(() => {
      enemySpawnTimerRef.current = null;
      setEnemyAnim('idle');
      afterMs?.();
    }, dur + 30);
  }, [getSpawnDurationMs]);

  const trackTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearBattleTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    if (playerSpawnTimerRef.current !== null) {
      window.clearTimeout(playerSpawnTimerRef.current);
      playerSpawnTimerRef.current = null;
    }
    if (enemySpawnTimerRef.current !== null) {
      window.clearTimeout(enemySpawnTimerRef.current);
      enemySpawnTimerRef.current = null;
    }
    if (bossBannerTimerRef.current !== null) {
      window.clearTimeout(bossBannerTimerRef.current);
      bossBannerTimerRef.current = null;
    }
  }, []);

  const resetBattleTransientUi = useCallback(() => {
    clearBattleTimers();
    setVfxEvents([]);
    setPopups([]);
    setScanDiscThrowing(false);
    setShieldBreakPulse(false);
    setArenaShake('none');
    setBossBanner(null);
    setTamerIntro(null);
    setPlayerAnim('idle');
    setEnemyAnim('idle');
    setNewlyCaptured(null);
    setEvoReveal(null);
    setEvoRequest(null);
  }, [clearBattleTimers]);

  const recoverStuckPhase = useCallback((state: RunState): RunState => {
    if (state.phase !== 'TURN_EXECUTION' && state.phase !== 'SPAWNING' && state.phase !== 'WAVE_CLEAR') {
      return state;
    }
    const activeAlive = (state.party[state.activeIdx]?.hp ?? 0) > 0;
    const anyAlive = state.party.some((m) => m.hp > 0);
    return {
      ...state,
      phase: activeAlive ? 'PLAYER_CHOICE' : anyAlive ? 'FORCE_SWITCH' : 'RUN_END',
      activeMenu: 'main',
    };
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const speed = metaRef.current.settings.battleSpeed || 1;
    return trackTimeout(fn, Math.max(80, Math.round(ms / speed)));
  }, [trackTimeout]);

  useEffect(() => {
    setAudioMuted(meta.settings.muted);
    setSfxVolume(meta.settings.sfxVolume);
    setBgmMuted(meta.settings.muted);
    setBgmVolume(meta.settings.musicVolume);
    saveMetaSave(meta);
  }, [meta]);

  const activeBgmTrack = resolveBgmTrack(screen, run);
  const activeBgmIntensity = resolveBgmIntensity(screen, run);
  useEffect(() => {
    setBgmTrack(activeBgmTrack);
  }, [activeBgmTrack]);

  useEffect(() => {
    setBgmIntensity(activeBgmIntensity);
  }, [activeBgmIntensity]);

  useEffect(() => {
    return () => {
      stopBgm();
    };
  }, []);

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
    let active = true;
    loadAllCustomSprites().then((loaded) => {
      if (active) setCustomSprites(loaded);
    });
    return () => {
      active = false;
      clearBattleTimers();
    };
  }, [clearBattleTimers]);

  const pushPopup = useCallback((target: 'player' | 'enemy', text: string, tone: DamagePopup['tone']) => {
    const id = uid('pop');
    setPopups((prev) => [...prev, { id, target, text, tone }]);
    trackTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 950);
  }, [trackTimeout]);

  const triggerShake = useCallback((level: VfxShake) => {
    if (level === 'none') return;
    setArenaShake(level);
    const ms = level === 'heavy' ? 440 : level === 'medium' ? 340 : 260;
    trackTimeout(() => setArenaShake('none'), ms);
  }, [trackTimeout]);

  const triggerVfx = useCallback(
    (
      moveId: MoveVfxId,
      actor: 'player' | 'enemy',
      target: 'player' | 'enemy',
      kind: MoveVfxEvent['kind'],
      hit: boolean,
      crit: boolean,
      corrupted = false
    ) => {
      const speed = metaRef.current.settings.battleSpeed || 1;
      const spec = MOVE_VFX[moveId];
      const id = uid('vfx');
      setVfxEvents((prev) => [...prev, { id, moveId, actor, target, kind, hit, crit, speed, corrupted }]);
      const cleanMs = Math.max(260, Math.round((spec.durationMs + 220) / speed));
      trackTimeout(() => {
        setVfxEvents((prev) => prev.filter((e) => e.id !== id));
      }, cleanMs);
      return spec;
    },
    [trackTimeout]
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
    const biomeId: BiomeId = Math.random() < 0.5 ? 'file_forest' : 'zero_plaza';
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
      corruptionOffer: null,
      corruptionClaimed: false,
      rerollCost: 80,
      rerollCount: 0,
      freeRerolls: 0,
      phase: 'PLAYER_CHOICE',
      battleLog: [`Entered ${BIOMES[biomeId].name}. A wild ${enemySp.name} appeared!`],
      biomeChoices: [],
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
    resetBattleTransientUi();
    commitRun(newRun);
    triggerPlayerSpawn();
    triggerEnemySpawn();
    setScreen('BATTLE');
  }, [commitRun, resetBattleTransientUi, triggerEnemySpawn, triggerPlayerSpawn]);

  const finishWaveVictory = useCallback((baseRun: RunState, captured = false) => {
    const res = computeWaveVictory(baseRun, metaRef.current, captured);
    for (const ev of res.moveLearnedEvents) {
      pushMoveLearnedToast(ev.speciesId, ev.moveIds, ev.monUid);
    }
    if (res.starterUnlockId) {
      pushStarterUnlockToast(res.starterUnlockId);
    }
    for (const grant of res.voucherGrants) {
      pushVoucherToast(grant.tier, grant.reason, grant.count);
    }
    for (const branchId of res.branchUnlockIds) {
      pushBranchUnlockToast(branchId);
    }
    commitMeta(res.nextMeta);
    playSfx(res.isClassicClear ? 'victory' : captured ? 'capture' : 'victory');
    commitRun(res.nextRun);
  }, [commitMeta, commitRun, pushBranchUnlockToast, pushMoveLearnedToast, pushStarterUnlockToast, pushVoucherToast]);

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
      move: MoveDef | EffectiveMove,
      res: ReturnType<typeof resolveMove>,
      options: { spCostOverride?: number; hitLabel?: string; skipSecondary?: boolean; suppressImpactSfx?: boolean } = {}
    ): { next: RunState; ko: boolean } => {
      const attacker = actor === 'player' ? state.party[state.activeIdx] : state.enemy;
      const defender = actor === 'player' ? state.enemy : state.party[state.activeIdx];
      const atkSp = SPECIES[attacker.speciesId];
      const defSp = SPECIES[defender.speciesId];
      const foeSide: 'player' | 'enemy' = actor === 'player' ? 'enemy' : 'player';

      const spSpent = options.spCostOverride ?? move.spCost;
      const nextAttacker = { ...attacker, sp: Math.max(0, attacker.sp - spSpent) };
      const nextDefender = { ...defender };
      const corrName = 'corruption' in move && move.corruption ? ` [${move.corruption.name}]` : '';
      let msg = options.hitLabel
        ? `${atkSp.name} ${options.hitLabel}:`
        : `${atkSp.name} used ${move.name}${corrName}.`;

      if (!res.hit) {
        playSfx('miss');
        pushPopup(foeSide, 'MISS', 'miss');
        msg += ' It missed!';
      } else if (move.category === 'status') {
        if (res.healed > 0) {
          nextAttacker.hp = Math.min(nextAttacker.maxHp, nextAttacker.hp + res.healed);
          if (!options.suppressImpactSfx) playSfx('heal');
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
          if (!options.suppressImpactSfx) playSfx('confirm');
          pushPopup(isDebuff ? foeSide : actor, res.buffNotes.join(' '), 'status');
          msg += ` ${res.buffNotes.join(', ')}.`;
        }
        if (!options.skipSecondary && 'cureSelfStatus' in move && move.cureSelfStatus && nextAttacker.status) {
          const oldStatus = nextAttacker.status;
          nextAttacker.status = null;
          nextAttacker.statusTurns = 0;
          pushPopup(actor, 'CURED', 'heal');
          msg += ` ${atkSp.name}'s ${oldStatus} was cured!`;
        }
        if (!options.skipSecondary && 'transferNegatives' in move && move.transferNegatives) {
          if (nextAttacker.status && !nextDefender.status) {
            const transferred = nextAttacker.status;
            nextDefender.status = transferred;
            nextDefender.statusTurns = Math.max(1, nextAttacker.statusTurns || 3);
            nextAttacker.status = null;
            nextAttacker.statusTurns = 0;
            pushPopup(foeSide, transferred.toUpperCase(), 'status');
            msg += ` Transferred ${transferred} to ${defSp.name}!`;
          }
          const negKeys = (Object.keys(nextAttacker.statStages) as Array<keyof typeof nextAttacker.statStages>).filter(
            (k) => nextAttacker.statStages[k] < 0
          );
          if (negKeys.length > 0) {
            nextAttacker.statStages = { ...nextAttacker.statStages };
            nextDefender.statStages = { ...nextDefender.statStages };
            const shiftedNotes: string[] = [];
            for (const key of negKeys) {
              const drop = nextAttacker.statStages[key];
              nextDefender.statStages[key] = Math.max(-4, Math.min(4, nextDefender.statStages[key] + drop));
              nextAttacker.statStages[key] = 0;
              shiftedNotes.push(`${key.toUpperCase()} ${drop}`);
            }
            pushPopup(foeSide, shiftedNotes.join(' '), 'status');
            msg += ` Shifted ${shiftedNotes.join(', ')} to ${defSp.name}!`;
          }
        }
        if (!options.skipSecondary && 'recoilRatio' in move && move.recoilRatio && nextAttacker.hp > 0) {
          const recoil = Math.max(1, Math.round(nextAttacker.maxHp * move.recoilRatio));
          nextAttacker.hp = Math.max(1, nextAttacker.hp - recoil);
          pushPopup(actor, `-${recoil}`, 'damage');
          msg += ` ${atkSp.name} took ${recoil} recoil damage.`;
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
          trackTimeout(() => setShieldBreakPulse(false), 600);
          pushPopup(foeSide, 'SHIELD BREAK!', 'crit');
          msg += ` ${defSp.name}'s barrier shattered!`;
        } else {
          if (res.crit) playSfx('crit');
          else if (res.effectiveness >= 1.25) playSfx('weak');
          else if (res.effectiveness <= 0.85) playSfx('resist');
          else if (!options.suppressImpactSfx) playSfx('hit');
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
        if (res.detonatedStatus) {
          nextDefender.status = null;
          nextDefender.statusTurns = 0;
          pushPopup(foeSide, 'DETONATED!', 'crit');
          msg += ` Detonated ${res.detonatedStatus}!`;
        }
        // Being hit wakes a sleeping Digimon before its next action.
        // Only successful damaging moves reach this branch; misses do not wake the target.
        if (nextDefender.status === 'sleep') {
          nextDefender.status = null;
          nextDefender.statusTurns = 0;
          msg += ` ${defSp.name} woke up!`;
        }
        if (!options.skipSecondary && 'transferNegatives' in move && move.transferNegatives) {
          if (nextAttacker.status && !nextDefender.status && nextDefender.hp > 0) {
            const transferred = nextAttacker.status;
            nextDefender.status = transferred;
            nextDefender.statusTurns = Math.max(1, nextAttacker.statusTurns || 3);
            nextAttacker.status = null;
            nextAttacker.statusTurns = 0;
            pushPopup(foeSide, transferred.toUpperCase(), 'status');
            msg += ` Transferred ${transferred} to ${defSp.name}!`;
          }
          const negKeys = (Object.keys(nextAttacker.statStages) as Array<keyof typeof nextAttacker.statStages>).filter(
            (k) => nextAttacker.statStages[k] < 0
          );
          if (negKeys.length > 0 && nextDefender.hp > 0) {
            nextAttacker.statStages = { ...nextAttacker.statStages };
            nextDefender.statStages = { ...nextDefender.statStages };
            const shiftedNotes: string[] = [];
            for (const key of negKeys) {
              const drop = nextAttacker.statStages[key];
              nextDefender.statStages[key] = Math.max(-4, Math.min(4, nextDefender.statStages[key] + drop));
              nextAttacker.statStages[key] = 0;
              shiftedNotes.push(`${key.toUpperCase()} ${drop}`);
            }
            pushPopup(foeSide, shiftedNotes.join(' '), 'status');
            msg += ` Shifted ${shiftedNotes.join(', ')} to ${defSp.name}!`;
          }
        }
        if (res.statusApplied && !nextDefender.status && nextDefender.hp > 0) {
          nextDefender.status = res.statusApplied;
          nextDefender.statusTurns = 3;
          msg += ` ${defSp.name} is afflicted with ${res.statusApplied}!`;
        }
        if (!options.skipSecondary && 'selfStatusOnHit' in move && move.selfStatusOnHit && move.statusEffect && !nextAttacker.status && nextAttacker.hp > 0) {
          nextAttacker.status = move.statusEffect;
          nextAttacker.statusTurns = 3;
          pushPopup(actor, move.statusEffect.toUpperCase(), 'status');
          msg += ` ${atkSp.name} caught ${move.statusEffect}!`;
        }
        if (!options.skipSecondary && 'spSiphonRatio' in move && move.spSiphonRatio && res.damage > 0 && nextAttacker.hp > 0) {
          const spRestored = Math.max(4, Math.min(Math.round(nextAttacker.maxSp * 0.3), Math.round(res.damage * move.spSiphonRatio)));
          const beforeSp = nextAttacker.sp;
          nextAttacker.sp = Math.min(nextAttacker.maxSp, nextAttacker.sp + spRestored);
          const actualSp = nextAttacker.sp - beforeSp;
          if (actualSp > 0) {
            pushPopup(actor, `+${actualSp} SP`, 'status');
            msg += ` Siphoned ${actualSp} SP.`;
          }
        }
        if (!options.skipSecondary && res.healed > 0 && nextAttacker.hp > 0) {
          nextAttacker.hp = Math.min(nextAttacker.maxHp, nextAttacker.hp + res.healed);
          pushPopup(actor, `+${res.healed}`, 'heal');
          msg += ` Restored ${res.healed} HP.`;
        }
        if (!options.skipSecondary && 'cureSelfStatus' in move && move.cureSelfStatus && nextAttacker.status && nextAttacker.hp > 0) {
          const oldStatus = nextAttacker.status;
          nextAttacker.status = null;
          nextAttacker.statusTurns = 0;
          pushPopup(actor, 'CURED', 'heal');
          msg += ` ${atkSp.name}'s ${oldStatus} was cured!`;
        }
        if (!options.skipSecondary && move.buff) {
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
        if (!options.skipSecondary && 'recoilRatio' in move && move.recoilRatio && nextAttacker.hp > 0) {
          const recoil = Math.max(1, Math.round(nextAttacker.maxHp * move.recoilRatio));
          nextAttacker.hp = Math.max(1, nextAttacker.hp - recoil);
          pushPopup(actor, `-${recoil}`, 'damage');
          msg += ` ${atkSp.name} took ${recoil} recoil damage.`;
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
    [appendLog, pushPopup, trackTimeout, triggerShake]
  );

  const handleEnemyKoSequence = useCallback(
    (next: RunState) => {
      setEnemyAnim('faint');
      schedule(() => {
        if (next.enemyTamer) {
          const nextTeam = [...next.enemyTamer.team];
          nextTeam[next.enemyTamer.activeIdx] = {
            ...next.enemy,
            hp: 0,
            statStages: { ...EMPTY_STAGES },
          };
          const nextIdx = chooseTamerForcedSwitch(nextTeam, next.party[next.activeIdx]);
          if (nextIdx >= 0) {
            const incoming = { ...nextTeam[nextIdx], statStages: { ...EMPTY_STAGES } };
            const midExp = Math.round(45 + next.enemy.level * 18 + next.wave * 6);
            const { party: nextParty, moveLearnedEvents } = grantPartyBattleExp(
              next.party,
              next.activeIdx,
              midExp,
              next.expShareCount,
              next.expAllCount
            );
            for (const ev of moveLearnedEvents) {
              pushMoveLearnedToast(ev.speciesId, ev.moveIds, ev.monUid);
            }
            const playerFainted = nextParty[next.activeIdx].hp <= 0;
            if (playerFainted) {
              playSfx('faint');
              setPlayerAnim('faint');
            }
            triggerEnemySpawn();
            setRun(
              appendLog(
                {
                  ...next,
                  party: nextParty,
                  enemy: incoming,
                  enemyTamer: {
                    ...next.enemyTamer,
                    team: nextTeam,
                    activeIdx: nextIdx,
                    swapCooldown: 0,
                  },
                  phase: playerFainted ? 'FORCE_SWITCH' : 'PLAYER_CHOICE',
                  activeMenu: playerFainted ? 'switch' : 'main',
                  faintedCount: playerFainted ? next.faintedCount + 1 : next.faintedCount,
                },
                `+${midExp} EXP! ${next.enemyTamer.name} sent out ${SPECIES[incoming.speciesId].name}!`
              )
            );
            return;
          }
        }
        finishWaveVictory(next, false);
      }, 480);
    },
    [appendLog, finishWaveVictory, pushMoveLearnedToast, schedule, triggerEnemySpawn]
  );

  const performMoveAnimated = useCallback(
    (
      state: RunState,
      actor: 'player' | 'enemy',
      move: MoveDef | EffectiveMove,
      onComplete: (next: RunState, ko: boolean, actorFainted: boolean, forcedSwitch: boolean) => void
    ) => {
      const attacker = actor === 'player' ? state.party[state.activeIdx] : state.enemy;
      const foeSide: 'player' | 'enemy' = actor === 'player' ? 'enemy' : 'player';
      const setActorAnim = actor === 'player' ? setPlayerAnim : setEnemyAnim;
      const setFoeAnim = actor === 'player' ? setEnemyAnim : setPlayerAnim;
      const atkSp = SPECIES[attacker.speciesId];
      const hitCount = 'hitCount' in move && move.hitCount > 1 ? move.hitCount : 1;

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
        schedule(() => onComplete(next, false, fainted, false), 220);
        return;
      }

      const executeHit = (hitState: RunState, hitIdx: number) => {
        const curAttacker = actor === 'player' ? hitState.party[hitState.activeIdx] : hitState.enemy;
        const curDefender = actor === 'player' ? hitState.enemy : hitState.party[hitState.activeIdx];
        const res = resolveMove(curAttacker, curDefender, move, actor === 'enemy');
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
          res.crit,
          Boolean('corruption' in move && move.corruption)
        );
        const speed = metaRef.current.settings.battleSpeed || 1;
        const moveSfxPlayed = playMoveSfx({
          move,
          spec,
          actor,
          speed,
          hit: res.hit,
          crit: res.crit,
          hitIdx,
        });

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
        const isFinalHit = hitIdx + 1 >= hitCount;
        const settleDelay = isFinalHit
          ? Math.max(300, spec.durationMs - impactDelay + 80)
          : Math.max(200, Math.round((spec.durationMs - impactDelay) * 0.65));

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

          const { next: actionNext, ko } = commitActionResult(hitState, actor, move, res, {
            spCostOverride: hitIdx === 0 ? move.spCost : 0,
            hitLabel: hitIdx > 0 ? `hit #${hitIdx + 1}` : undefined,
            skipSecondary: hitIdx > 0,
            suppressImpactSfx: moveSfxPlayed,
          });

          const canFollowUp = !ko && hitIdx + 1 < hitCount;
          if (canFollowUp) {
            setRun(actionNext);
            schedule(() => {
              setActorAnim('idle');
              setFoeAnim('idle');
              schedule(() => executeHit(actionNext, hitIdx + 1), 90);
            }, settleDelay);
            return;
          }

          const { next, fainted } = applyEndOfTurnStatus(actionNext);
          const defenderCanSwitch =
            actor === 'enemy'
              ? next.party.some((m, i) => i !== next.activeIdx && m.hp > 0)
              : Boolean(
                  next.enemyTamer &&
                    next.enemyTamer.team.some((m, i) => i !== next.enemyTamer!.activeIdx && m.hp > 0)
                );
          const shouldForceSwitch = Boolean(move.forceSwitch && res.hit && !ko && !fainted && defenderCanSwitch);
          setRun(next);

          schedule(() => {
            setActorAnim('idle');
            if (!ko) setFoeAnim('idle');
            onComplete(next, ko, fainted, shouldForceSwitch);
          }, settleDelay);
        }, impactDelay);
      };

      executeHit(state, 0);
    },
    [appendLog, commitActionResult, pushPopup, schedule, triggerShake, triggerVfx]
  );

  const applyForcedSwitch = useCallback(
    (next: RunState, target: 'player' | 'enemy') => {
      if (target === 'player') {
        const nextParty = [...next.party];
        const outMon = nextParty[next.activeIdx];
        const outName = SPECIES[outMon.speciesId].name;
        nextParty[next.activeIdx] = { ...outMon, statStages: { ...EMPTY_STAGES } };
        const forced = appendLog(
          { ...next, party: nextParty, phase: 'FORCE_SWITCH', activeMenu: 'switch' },
          `${outName} was banished through space-time! Choose another partner.`
        );
        setPlayerAnim('idle');
        setEnemyAnim('idle');
        commitRun(forced);
        return;
      }
      if (!next.enemyTamer) {
        setPlayerAnim('idle');
        setEnemyAnim('idle');
        setRun((cur) => (cur ? { ...cur, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : cur));
        return;
      }
      const benchIndices = next.enemyTamer.team
        .map((m, i) => ({ m, i }))
        .filter(({ m, i }) => i !== next.enemyTamer!.activeIdx && m.hp > 0)
        .map(({ i }) => i);
      if (benchIndices.length === 0) {
        setPlayerAnim('idle');
        setEnemyAnim('idle');
        setRun((cur) => (cur ? { ...cur, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : cur));
        return;
      }
      const swapIdx = benchIndices[Math.floor(Math.random() * benchIndices.length)];
      const nextTeam = [...next.enemyTamer.team];
      const oldName = SPECIES[next.enemy.speciesId].name;
      nextTeam[next.enemyTamer.activeIdx] = { ...next.enemy, statStages: { ...EMPTY_STAGES } };
      const incoming = { ...nextTeam[swapIdx], statStages: { ...EMPTY_STAGES } };
      const newName = SPECIES[incoming.speciesId].name;
      const switched = appendLog(
        {
          ...next,
          enemy: incoming,
          enemyTamer: { ...next.enemyTamer, team: nextTeam, activeIdx: swapIdx, swapCooldown: 1 },
          phase: 'TURN_EXECUTION',
          activeMenu: 'main',
        },
        `${next.enemyTamer.name}'s ${oldName} was torn out of battle! ${newName} was dragged in!`
      );
      setPlayerAnim('idle');
      setEnemyAnim('idle');
      commitRun(switched);
      triggerEnemySpawn(() => {
        setRun((cur) => (cur ? { ...cur, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : cur));
      });
    },
    [appendLog, commitRun, triggerEnemySpawn]
  );

  const handleEnemyTurnAfterAction = useCallback(
    (state: RunState) => {
      const eMove = chooseEnemyMove(state.enemy, state.party[state.activeIdx]);
      performMoveAnimated(state, 'enemy', eMove, (next, ko, actorFainted, forcedSwitch) => {
        if (actorFainted) {
          if (next.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(next);
          else handlePlayerDefeat(next);
        } else if (ko) {
          handlePlayerDefeat(next);
        } else if (forcedSwitch) {
          applyForcedSwitch(next, 'player');
        } else {
          setPlayerAnim('idle');
          setEnemyAnim('idle');
          setRun((cur) => (cur ? { ...cur, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : cur));
        }
      });
    },
    [applyForcedSwitch, handleEnemyKoSequence, handlePlayerDefeat, performMoveAnimated]
  );

  const handleSelectMove = useCallback(
    (move: MoveDef | EffectiveMove) => {
      const cur = runRef.current;
      if (!cur || cur.phase !== 'PLAYER_CHOICE') return;
      const p = cur.party[cur.activeIdx];
      if (move.spCost > p.sp) return;

      commitRun({ ...cur, phase: 'TURN_EXECUTION', activeMenu: 'main' });

      // Trainers may voluntarily swap before the player's move when severely disadvantaged
      // and a bench partner can absorb the incoming hit and improve the matchup.
      if (cur.enemyTamer) {
        const swapIdx = chooseTamerSwitch(cur.enemyTamer, cur.enemy, p);
        if (swapIdx !== null) {
          const nextTeam = [...cur.enemyTamer.team];
          const oldName = SPECIES[cur.enemy.speciesId].name;
          nextTeam[cur.enemyTamer.activeIdx] = {
            ...cur.enemy,
            statStages: { ...EMPTY_STAGES },
          };
          const incoming = {
            ...nextTeam[swapIdx],
            statStages: { ...EMPTY_STAGES },
          };
          const newName = SPECIES[incoming.speciesId].name;
          const switchedState: RunState = appendLog(
            {
              ...cur,
              enemy: incoming,
              enemyTamer: {
                ...cur.enemyTamer,
                team: nextTeam,
                activeIdx: swapIdx,
                swapCooldown: 1,
              },
              phase: 'TURN_EXECUTION',
              activeMenu: 'main',
            },
            `${cur.enemyTamer.name} withdrew ${oldName} and sent out ${newName}!`
          );
          playSfx('confirm');
          commitRun(switchedState);
          triggerEnemySpawn(() => {
            performMoveAnimated(switchedState, 'player', move, (afterPlayer, ko, actorFainted, forcedSwitch) => {
              if (ko) {
                if (afterPlayer.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterPlayer);
                else handlePlayerDefeat(afterPlayer);
              } else if (actorFainted) {
                handlePlayerDefeat(afterPlayer);
              } else if (forcedSwitch) {
                applyForcedSwitch(afterPlayer, 'enemy');
              } else {
                setPlayerAnim('idle');
                setEnemyAnim('idle');
                setRun((st) => (st ? { ...st, phase: 'PLAYER_CHOICE', activeMenu: 'main' } : st));
              }
            });
          });
          return;
        }
      }

      const turnState: RunState =
        cur.enemyTamer && (cur.enemyTamer.swapCooldown ?? 0) > 0
          ? {
              ...cur,
              enemyTamer: {
                ...cur.enemyTamer,
                swapCooldown: Math.max(0, (cur.enemyTamer.swapCooldown ?? 0) - 1),
              },
            }
          : cur;

      const eMove = chooseEnemyMove(turnState.enemy, p);
      const pSpd = computeStats(p).spd * getStageMultiplier(p.statStages.spd);
      const eSpd = computeStats(turnState.enemy).spd * getStageMultiplier(turnState.enemy.statStages.spd);
      const pPrio = move.priority ?? 0;
      const ePrio = eMove.priority ?? 0;
      const playerFirst = pPrio !== ePrio ? pPrio > ePrio : pSpd >= eSpd;

      if (playerFirst) {
        performMoveAnimated(turnState, 'player', move, (afterPlayer, ko, actorFainted, forcedSwitch) => {
          if (ko) {
            if (afterPlayer.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterPlayer);
            else handlePlayerDefeat(afterPlayer);
          } else if (actorFainted) {
            handlePlayerDefeat(afterPlayer);
          } else if (forcedSwitch) {
            applyForcedSwitch(afterPlayer, 'enemy');
          } else {
            handleEnemyTurnAfterAction(afterPlayer);
          }
        });
      } else {
        performMoveAnimated(turnState, 'enemy', eMove, (afterEnemy, ko, actorFainted, forcedSwitch) => {
          if (actorFainted) {
            if (afterEnemy.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterEnemy);
            else handlePlayerDefeat(afterEnemy);
          } else if (ko) {
            handlePlayerDefeat(afterEnemy);
          } else if (forcedSwitch) {
            applyForcedSwitch(afterEnemy, 'player');
          } else {
            performMoveAnimated(afterEnemy, 'player', move, (afterPlayer, eKo, playerFainted, enemyForcedSwitch) => {
              if (eKo) {
                if (afterPlayer.party.some((mon) => mon.hp > 0)) handleEnemyKoSequence(afterPlayer);
                else handlePlayerDefeat(afterPlayer);
              } else if (playerFainted) {
                handlePlayerDefeat(afterPlayer);
              } else if (enemyForcedSwitch) {
                applyForcedSwitch(afterPlayer, 'enemy');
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
    [appendLog, applyForcedSwitch, commitRun, handleEnemyKoSequence, handleEnemyTurnAfterAction, handlePlayerDefeat, performMoveAnimated, triggerEnemySpawn]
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
        commitRun({ ...next, phase: 'PLAYER_CHOICE' });
        triggerPlayerSpawn();
      } else {
        commitRun({ ...next, phase: 'TURN_EXECUTION' });
        triggerPlayerSpawn(() => handleEnemyTurnAfterAction(next));
      }
    },
    [appendLog, commitRun, handleEnemyTurnAfterAction, triggerPlayerSpawn]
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
      commitRun(afterThrow);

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
          commitRun(failed);
          schedule(() => handleEnemyTurnAfterAction(failed), 320);
        }
      }, 760);
    },
    [appendLog, commitRun, finishWaveVictory, handleEnemyTurnAfterAction, pushPopup, schedule]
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
      commitRun(nextRun);
      playSfx('confirm');
      setNewlyCaptured(null);
    },
    [appendLog, commitRun, newlyCaptured]
  );

  const handleBuyOffer = useCallback((offer: ShopOffer, targetIdx = 0, isFree = false) => {
    const cur = runRef.current;
    if (!cur) return;
    const res = applyShopPurchase(cur, offer, targetIdx, isFree);
    if (!res) return;
    playSfx('buy');
    for (const ev of res.moveLearnedEvents) {
      pushMoveLearnedToast(ev.speciesId, ev.moveIds, ev.monUid);
    }
    if (res.grantedVoucher) {
      const prevMeta = metaRef.current;
      commitMeta({
        ...prevMeta,
        vouchers: {
          ...prevMeta.vouchers,
          [res.grantedVoucher]: prevMeta.vouchers[res.grantedVoucher] + 1,
        },
      });
      if (isFree) pushVoucherToast(res.grantedVoucher, 'Free Reward');
    }
    commitRun(res.nextRun);
  }, [commitMeta, commitRun, pushMoveLearnedToast, pushVoucherToast]);

  const handleRerollShop = useCallback(() => {
    const cur = runRef.current;
    if (!cur) return;
    const freeRerolls = cur.freeRerolls;
    const useFree = freeRerolls > 0;
    if (!useFree && cur.bits < cur.rerollCost) return;
    playSfx('cursor');
    const luck = calculateTeamLuck(cur.party, cur.luckBonus);
    const expShareCount = cur.expShareCount;
    const hasFainted = cur.party.some((m) => m.hp <= 0);
    const hasStatus = cur.party.some((m) => m.hp > 0 && Boolean(m.status));
    const bossMinRarity: 'great' | 'ultra' | undefined =
      cur.wave % 10 === 0 ? (cur.wave >= 30 ? 'ultra' : 'great') : undefined;
    commitRun({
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
      corruptionOffer:
        cur.corruptionOffer && !cur.corruptionClaimed
          ? rollCorruptionOffer(cur.party, cur.corruptionOffer) ?? cur.corruptionOffer
          : cur.corruptionOffer,
      rerollCount: cur.rerollCount + 1,
      rerollCost: useFree ? cur.rerollCost : Math.round(cur.rerollCost * 1.45),
    });
  }, [commitRun]);

  const handleApplyCorruption = useCallback((partyIdx: number, slotIdx: number) => {
    const cur = runRef.current;
    if (!cur) return;
    const next = applyCorruptionToMoveSlot(cur, partyIdx, slotIdx);
    if (!next) return;
    playSfx('evo');
    commitRun(next);
  }, [commitRun]);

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
      if (bossBannerTimerRef.current !== null) {
        window.clearTimeout(bossBannerTimerRef.current);
        bossBannerTimerRef.current = null;
      }
      if (isBossWave) {
        playSfx('boss_intro');
        setBossBanner({
          kind: 'boss',
          title: isFinalBossWave ? 'Final Boss Encounter' : `Zone Guardian · Wave ${nextWave}`,
          subtitle: sp.name,
          isFinal: isFinalBossWave,
        });
        bossBannerTimerRef.current = window.setTimeout(() => {
          bossBannerTimerRef.current = null;
          setBossBanner(null);
        }, 2200);
      } else if (tamer) {
        playSfx('tamer_intro');
        setBossBanner(null);
        setTamerIntro({ tamer, wave: nextWave, nonce: Date.now() });
      } else {
        setBossBanner(null);
        setTamerIntro(null);
      }
      commitRun({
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
    [commitRun, triggerEnemySpawn]
  );

  const handleContinueFromShop = useCallback(() => {
    const cur = runRef.current;
    if (!cur) return;
    playSfx('confirm');
    const biomeShift = cur.wave % 10 === 0;
    if (biomeShift) {
      const currentBiome = BIOMES[cur.biomeId];
      if (cur.hasZoneMap && currentBiome.nextBiomes.length > 1) {
        commitRun({ ...cur, phase: 'BIOME_SELECT', biomeChoices: currentBiome.nextBiomes });
        return;
      }
      const nextBiome = currentBiome.nextBiomes[Math.floor(Math.random() * currentBiome.nextBiomes.length)];
      spawnNextWave(cur, nextBiome);
      return;
    }
    spawnNextWave(cur, cur.biomeId);
  }, [commitRun, spawnNextWave]);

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
      commitRun(appendLog({ ...cur, party: nextParty, bag }, `${oldName} digivolved into ${targetSp.name}!`));
      triggerBgmStinger('digivolve');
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
    [appendLog, commitRun, schedule]
  );

  const handleDegenerate = useCallback(
    (partyIdx: number, targetId: SpeciesId) => {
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
      commitRun(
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
    [appendLog, commitRun, schedule]
  );

  const handleReplaceMove = useCallback((partyIdx: number, slotIdx: number, moveId: MoveId) => {
    const cur = runRef.current;
    if (!cur) return;
    const party = [...cur.party];
    const mon = { ...party[partyIdx], moves: [...party[partyIdx].moves] };
    mon.moves[slotIdx] = { moveId };
    party[partyIdx] = mon;
    playSfx('confirm');
    commitRun({ ...cur, party });
  }, [commitRun]);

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
            resetBattleTransientUi();
            commitMeta(m);
            commitRun(r ? recoverStuckPhase(r) : null);
          }}
          onBack={() => setScreen('TITLE')}
        />
      );
    }

    if (screen === 'SETTINGS') {
      return (
        <SettingsView
          meta={meta}
          customSprites={customSprites}
          onUpdateMeta={setMeta}
          onOpenSpriteManager={() => setScreen('SPRITE_MANAGER')}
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
          onBack={() => setScreen('SETTINGS')}
        />
      );
    }

    if (screen === 'HOW_TO_PLAY') {
      return <TutorialModal onClose={() => setScreen('TITLE')} />;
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
          tamerIntro={tamerIntro}
          onDismissTamerIntro={() => setTamerIntro(null)}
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
          onApplyCorruption={handleApplyCorruption}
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
            resetBattleTransientUi();
            const cur = runRef.current;
            if (cur) {
              const recovered = recoverStuckPhase(cur);
              if (recovered !== cur) commitRun(recovered);
            }
            setScreen('TITLE');
          }}
          onRestartRun={() => {
            resetBattleTransientUi();
            const cur = runRef.current;
            if (cur) {
              const recovered = recoverStuckPhase(cur);
              if (recovered !== cur) commitRun(recovered);
            }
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
          const cur = runRef.current;
          if (cur) {
            const recovered = recoverStuckPhase(cur);
            if (recovered !== cur) commitRun(recovered);
          }
          setScreen('BATTLE');
          triggerPlayerSpawn();
          triggerEnemySpawn();
        }}
        onOpenGacha={() => {
          gachaReturnScreenRef.current = 'TITLE';
          setScreen('GACHA');
        }}
        onOpenFieldGuide={() => setScreen('FIELD_GUIDE')}
        onOpenSettings={() => setScreen('SETTINGS')}
        onOpenHowToPlay={() => setScreen('HOW_TO_PLAY')}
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
