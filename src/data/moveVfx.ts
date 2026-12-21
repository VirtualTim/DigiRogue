import { DEFAULT_SPEC, MoveVfxSpec } from './moveVfx/types';
import { CORE_MOVE_VFX } from './moveVfx/core';
import { ROSTER_MOVE_VFX } from './moveVfx/roster';

export type { VfxArchetype, VfxShape, VfxShake, MoveVfxSpec } from './moveVfx/types';

export const MOVE_VFX: Record<string, MoveVfxSpec> = {
  ...CORE_MOVE_VFX,
  ...ROSTER_MOVE_VFX,
};

export function getMoveVfx(moveId: string): MoveVfxSpec {
  return MOVE_VFX[moveId] ?? DEFAULT_SPEC;
}
