import { Attribute, ElementType, MoveDef } from '../types/game';
import { CORE_MOVES } from './moves/core';
import { IN_TRAINING_SIGNATURE_MOVES } from './moves/inTraining';
import { ROOKIE_SIGNATURE_MOVES } from './moves/rookie';
import { CHAMPION_SIGNATURE_MOVES } from './moves/champion';
import { ULTIMATE_SIGNATURE_MOVES } from './moves/ultimate';
import { MEGA_SIGNATURE_MOVES } from './moves/mega';

const RAW_MOVES = {
  ...CORE_MOVES,
  ...MEGA_SIGNATURE_MOVES,
  ...ULTIMATE_SIGNATURE_MOVES,
  ...CHAMPION_SIGNATURE_MOVES,
  ...ROOKIE_SIGNATURE_MOVES,
  ...IN_TRAINING_SIGNATURE_MOVES,
} satisfies Record<string, MoveDef<string>>;

export type MoveId = keyof typeof RAW_MOVES;

export const MOVES: Record<MoveId, MoveDef> =
  RAW_MOVES as Record<MoveId, MoveDef>;

export function isMoveId(id: string): id is MoveId {
  return Object.hasOwn(MOVES, id);
}

// Classic Digimon Attribute Triangle: Vaccine > Virus > Data > Vaccine
export function getAttributeMultiplier(attacker: Attribute, defender: Attribute): number {
  if (attacker === 'Free' || defender === 'Free') return 1;
  if (attacker === defender) return 1;
  if (
    (attacker === 'Vaccine' && defender === 'Virus') ||
    (attacker === 'Virus' && defender === 'Data') ||
    (attacker === 'Data' && defender === 'Vaccine')
  ) {
    return 1.35;
  }
  return 0.78;
}

const ELEMENT_CHART: Partial<Record<ElementType, { strong: ElementType[]; weak: ElementType[] }>> = {
  Fire: { strong: ['Plant', 'Steel'], weak: ['Water', 'Earth'] },
  Water: { strong: ['Fire', 'Earth'], weak: ['Electric', 'Plant'] },
  Plant: { strong: ['Water', 'Earth'], weak: ['Fire', 'Wind'] },
  Electric: { strong: ['Water', 'Wind'], weak: ['Earth'] },
  Wind: { strong: ['Plant', 'Earth'], weak: ['Electric', 'Steel'] },
  Earth: { strong: ['Fire', 'Electric', 'Steel'], weak: ['Water', 'Plant', 'Wind'] },
  Light: { strong: ['Dark'], weak: ['Dark'] }, // Mutual high-impact
  Dark: { strong: ['Light'], weak: ['Light'] },
  Steel: { strong: ['Wind', 'Earth'], weak: ['Fire', 'Electric'] },
};

export function getElementMultiplier(moveElement: ElementType, targetElement: ElementType): number {
  if (moveElement === 'Neutral' || targetElement === 'Neutral') return 1;
  const entry = ELEMENT_CHART[moveElement];
  if (!entry) return 1;
  if (entry.strong.includes(targetElement)) return 1.3;
  if (entry.weak.includes(targetElement)) return 0.78;
  return 1;
}

export function getTotalEffectiveness(
  moveElement: ElementType,
  attackerAttr: Attribute,
  targetElement: ElementType,
  targetAttr: Attribute
): number {
  return getAttributeMultiplier(attackerAttr, targetAttr) * getElementMultiplier(moveElement, targetElement);
}

export type EffectivenessTier = 'weak_plus' | 'weak' | 'mixed' | 'neutral' | 'resist' | 'resist_plus';

export interface EffectivenessInfo {
  attrMult: number;
  elemMult: number;
  total: number;
  tier: EffectivenessTier;
  label: string;
  color: string;
  tooltip: string;
}

export function getEffectivenessInfo(
  moveElement: ElementType,
  attackerAttr: Attribute,
  targetElement: ElementType,
  targetAttr: Attribute
): EffectivenessInfo {
  const attrMult = getAttributeMultiplier(attackerAttr, targetAttr);
  const elemMult = getElementMultiplier(moveElement, targetElement);
  const total = attrMult * elemMult;

  const attrStrong = attrMult > 1;
  const attrWeak = attrMult < 1;
  const elemStrong = elemMult > 1;
  const elemWeak = elemMult < 1;

  let tier: EffectivenessTier = 'neutral';
  let label = 'Neutral';
  let color = '#94a3b8';

  if (attrStrong && elemStrong) {
    tier = 'weak_plus';
    label = 'Weak+';
    color = '#10b981';
  } else if (attrWeak && elemWeak) {
    tier = 'resist_plus';
    label = 'Resist+';
    color = '#f43f5e';
  } else if ((attrStrong && elemWeak) || (attrWeak && elemStrong)) {
    tier = 'mixed';
    label = 'Mixed';
    color = '#94a3b8';
  } else if (attrStrong || elemStrong) {
    tier = 'weak';
    label = 'Weak';
    color = '#10b981';
  } else if (attrWeak || elemWeak) {
    tier = 'resist';
    label = 'Resist';
    color = '#f43f5e';
  }

  const fmt = (n: number) => `${Number(n.toFixed(2))}×`;
  const tooltip = `Attr ${fmt(attrMult)} · Elem ${fmt(elemMult)} = ${fmt(total)}`;

  return { attrMult, elemMult, total, tier, label, color, tooltip };
}

export const ATTRIBUTE_STYLE: Record<Attribute, { label: string; color: string; short: string }> = {
  Vaccine: { label: 'Vaccine', color: '#10b981', short: 'VAC' },
  Data: { label: 'Data', color: '#38bdf8', short: 'DAT' },
  Virus: { label: 'Virus', color: '#f43f5e', short: 'VIR' },
  Free: { label: 'Free', color: '#cbd5e1', short: 'FRE' },
};

export const ELEMENT_COLOR: Record<ElementType, string> = {
  Fire: '#f97316',
  Water: '#38bdf8',
  Plant: '#22c55e',
  Electric: '#facc15',
  Wind: '#2dd4bf',
  Earth: '#b45309',
  Light: '#fde68a',
  Dark: '#a78bfa',
  Steel: '#94a3b8',
  Neutral: '#cbd5e1',
};
