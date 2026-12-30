import React from 'react';
import {
  Compass,
  Cpu,
  Disc3,
  Egg,
  Heart,
  KeyRound,
  RefreshCw,
  Sparkles,
  Ticket,
  TrendingUp,
} from 'lucide-react';
import { ShopItemCategory, ShopItemId } from '../types/game';

interface ItemTypeIconProps {
  category?: ShopItemCategory | 'egg';
  itemId?: ShopItemId;
  className?: string;
  color?: string;
}

export const ItemTypeIcon: React.FC<ItemTypeIconProps> = ({
  category,
  itemId,
  className = 'w-3.5 h-3.5 shrink-0',
  color,
}) => {
  const style = color ? { color } : undefined;

  if (category === 'egg') {
    return <Egg className={className} style={style ?? { color: '#fbbf24' }} />;
  }
  if (category === 'heal') {
    return <Heart className={className} style={style ?? { color: '#34d399' }} />;
  }
  if (category === 'disc') {
    return <Disc3 className={className} style={style ?? { color: '#38bdf8' }} />;
  }
  if (category === 'core') {
    return <Cpu className={className} style={style ?? { color: '#a78bfa' }} />;
  }
  if (category === 'evo') {
    return <KeyRound className={className} style={style ?? { color: '#f59e0b' }} />;
  }
  if (category === 'voucher') {
    return <Ticket className={className} style={style ?? { color: '#f472b6' }} />;
  }
  if (category === 'upgrade') {
    if (itemId === 'zone_map') {
      return <Compass className={className} style={style ?? { color: '#38bdf8' }} />;
    }
    if (itemId === 'luck_boost') {
      return <Sparkles className={className} style={style ?? { color: '#fde047' }} />;
    }
    if (itemId === 'reroll_pass') {
      return <RefreshCw className={className} style={style ?? { color: '#c084fc' }} />;
    }
    return <TrendingUp className={className} style={style ?? { color: '#34d399' }} />;
  }

  return <Sparkles className={className} style={style ?? { color: '#cbd5e1' }} />;
};
