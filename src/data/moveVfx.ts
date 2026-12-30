import type { MoveId } from './moves';
import { MoveVfxSpec } from './moveVfx/types';
import { CORE_MOVE_VFX } from './moveVfx/core';
import { ROSTER_MOVE_VFX } from './moveVfx/roster';

export type { VfxArchetype, VfxShape, VfxShake, MoveVfxSpec } from './moveVfx/types';

export type ItemVfxId = 'hp_disk' | 'super_hp_disk' | 'sp_disk' | 'revive_disk';
export type MoveVfxId = MoveId | ItemVfxId;

export const MOVE_VFX: Record<MoveVfxId, MoveVfxSpec> = {
  ...CORE_MOVE_VFX,
  ...ROSTER_MOVE_VFX,
};
