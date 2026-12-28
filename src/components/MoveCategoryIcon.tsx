import React from 'react';
import { Heart, Shield, Sparkles, Swords, TrendingDown, TrendingUp } from 'lucide-react';
import { MoveDef } from '../types/game';

export type MoveRole = 'physical' | 'special' | 'buff' | 'debuff' | 'heal' | 'status';

export interface MoveRoleMeta {
  role: MoveRole;
  label: string;
  color: string;
}

export function getMoveRole(
  move: Pick<MoveDef, 'category' | 'buff' | 'buffTarget' | 'healRatio'>
): MoveRole {
  if (move.category === 'physical') return 'physical';
  if (move.category === 'special') return 'special';
  if (move.healRatio) return 'heal';
  if (move.buffTarget === 'enemy') return 'debuff';
  if (move.buff) {
    const values = Object.values(move.buff);
    const hasNegative = values.some((v) => (v ?? 0) < 0);
    const hasPositive = values.some((v) => (v ?? 0) > 0);
    if (hasNegative && !hasPositive) return 'debuff';
    return 'buff';
  }
  return 'status';
}

export function getMoveRoleMeta(
  move: Pick<MoveDef, 'category' | 'buff' | 'buffTarget' | 'healRatio'>
): MoveRoleMeta {
  const role = getMoveRole(move);
  switch (role) {
    case 'physical':
      return { role, label: 'Physical', color: '#fb923c' };
    case 'special':
      return { role, label: 'Special', color: '#38bdf8' };
    case 'heal':
      return { role, label: 'Heal', color: '#34d399' };
    case 'debuff':
      return { role, label: 'Debuff', color: '#fb7185' };
    case 'buff':
      return { role, label: 'Buff', color: '#34d399' };
    default:
      return { role, label: 'Status', color: '#22d3ee' };
  }
}

interface MoveCategoryIconProps {
  move: Pick<MoveDef, 'category' | 'buff' | 'buffTarget' | 'healRatio'>;
  className?: string;
}

export const MoveCategoryIcon: React.FC<MoveCategoryIconProps> = ({
  move,
  className = 'w-3.5 h-3.5',
}) => {
  const { role, label } = getMoveRoleMeta(move);

  return (
    <span title={label} aria-label={label} className="inline-flex shrink-0">
      {role === 'physical' ? (
        <Swords className={`${className} text-orange-400`} />
      ) : role === 'special' ? (
        <Sparkles className={`${className} text-sky-400`} />
      ) : role === 'heal' ? (
        <Heart className={`${className} text-emerald-400`} />
      ) : role === 'debuff' ? (
        <TrendingDown className={`${className} text-rose-400`} />
      ) : role === 'buff' ? (
        <TrendingUp className={`${className} text-emerald-400`} />
      ) : (
        <Shield className={`${className} text-cyan-400`} />
      )}
    </span>
  );
};
