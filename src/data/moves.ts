import { Attribute, ElementType, MoveDef } from '../types/game';

export const MOVES: Record<string, MoveDef> = {
  // Neutral / Starter
  tackle: {
    id: 'tackle',
    name: 'Data Strike',
    element: 'Neutral',
    category: 'physical',
    power: 40,
    accuracy: 100,
    spCost: 0,
    description: 'Reliable physical rush. Costs no SP.',
  },
  bubble_pop: {
    id: 'bubble_pop',
    name: 'Bubble Blow',
    element: 'Water',
    category: 'special',
    power: 35,
    accuracy: 100,
    spCost: 0,
    description: 'Foam burst fired by In-Training Digimon.',
  },
  power_charge: {
    id: 'power_charge',
    name: 'Power Charge',
    element: 'Neutral',
    category: 'status',
    power: 0,
    accuracy: 100,
    spCost: 6,
    buff: { atk: 2 },
    buffTarget: 'self',
    description: 'Sharply raises Attack.',
  },
  guard_stance: {
    id: 'guard_stance',
    name: 'Iron Guard',
    element: 'Steel',
    category: 'status',
    power: 0,
    accuracy: 100,
    spCost: 6,
    buff: { def: 2, res: 1 },
    buffTarget: 'self',
    description: 'Fortifies Defense and Resistance.',
  },
  data_recover: {
    id: 'data_recover',
    name: 'Recover Data',
    element: 'Light',
    category: 'status',
    power: 0,
    accuracy: 100,
    spCost: 12,
    healRatio: 0.45,
    description: 'Restores 45% of maximum HP.',
  },
  speed_boost: {
    id: 'speed_boost',
    name: 'Overclock',
    element: 'Electric',
    category: 'status',
    power: 0,
    accuracy: 100,
    spCost: 8,
    buff: { spd: 2, int: 1 },
    buffTarget: 'self',
    description: 'Raises Speed and Spirit significantly.',
  },
  // Fire
  pepper_breath: {
    id: 'pepper_breath',
    name: 'Pepper Breath',
    element: 'Fire',
    category: 'special',
    power: 52,
    accuracy: 95,
    spCost: 5,
    statusChance: 0.15,
    statusEffect: 'burn',
    description: 'Classic fireball that may burn the foe.',
  },
  pyro_sphere: {
    id: 'pyro_sphere',
    name: 'Pyro Sphere',
    element: 'Fire',
    category: 'special',
    power: 60,
    accuracy: 95,
    spCost: 6,
    statusChance: 0.2,
    statusEffect: 'burn',
    description: 'Concentrated crimson flame orb.',
  },
  corona_flame: {
    id: 'corona_flame',
    name: 'Corona Flame',
    element: 'Fire',
    category: 'physical',
    power: 58,
    accuracy: 95,
    spCost: 6,
    statusChance: 0.15,
    statusEffect: 'burn',
    description: 'Solar-infused burning punch.',
  },
  mega_flame: {
    id: 'mega_flame',
    name: 'Mega Flame',
    element: 'Fire',
    category: 'special',
    power: 88,
    accuracy: 90,
    spCost: 12,
    statusChance: 0.25,
    statusEffect: 'burn',
    description: 'Scorching dragon breath.',
  },
  giga_destroyer: {
    id: 'giga_destroyer',
    name: 'Giga Destroyer',
    element: 'Fire',
    category: 'physical',
    power: 108,
    accuracy: 88,
    spCost: 16,
    critBonus: 0.1,
    description: 'Dual organic missile barrage.',
  },
  terra_force: {
    id: 'terra_force',
    name: 'Terra Force',
    element: 'Fire',
    category: 'special',
    power: 125,
    accuracy: 92,
    spCost: 20,
    critBonus: 0.15,
    description: 'Condenses planetary energy into a blazing sun.',
  },
  atomic_blaster: {
    id: 'atomic_blaster',
    name: 'Atomic Blaster',
    element: 'Fire',
    category: 'special',
    power: 112,
    accuracy: 90,
    spCost: 18,
    description: 'Devastating crimson energy beam.',
  },
  sol_blaster: {
    id: 'sol_blaster',
    name: 'Sol Blaster',
    element: 'Fire',
    category: 'special',
    power: 122,
    accuracy: 94,
    spCost: 19,
    statusChance: 0.3,
    statusEffect: 'burn',
    description: 'Blazing solar flare from the core.',
  },
  meteor_wing: {
    id: 'meteor_wing',
    name: 'Meteor Wing',
    element: 'Fire',
    category: 'special',
    power: 78,
    accuracy: 95,
    spCost: 10,
    description: 'Flaming feathers sweep the arena.',
  },
  // Water / Ice
  blue_blaster: {
    id: 'blue_blaster',
    name: 'Blue Blaster',
    element: 'Water',
    category: 'special',
    power: 54,
    accuracy: 95,
    spCost: 5,
    description: 'Chilled stream of azure flame.',
  },
  lunar_claw: {
    id: 'lunar_claw',
    name: 'Lunar Claw',
    element: 'Water',
    category: 'physical',
    power: 56,
    accuracy: 100,
    spCost: 5,
    statusChance: 0.12,
    statusEffect: 'freeze',
    description: 'Frosty moonlight slash.',
  },
  marching_fishes: {
    id: 'marching_fishes',
    name: 'Marching Fishes',
    element: 'Water',
    category: 'special',
    power: 55,
    accuracy: 100,
    spCost: 5,
    description: 'Commands a rushing school of data fish.',
  },
  ice_arrow: {
    id: 'ice_arrow',
    name: 'Icicle Lance',
    element: 'Water',
    category: 'physical',
    power: 76,
    accuracy: 95,
    spCost: 9,
    statusChance: 0.2,
    statusEffect: 'freeze',
    description: 'Freezing horn rush.',
  },
  cocytus_breath: {
    id: 'cocytus_breath',
    name: 'Cocytus Breath',
    element: 'Water',
    category: 'special',
    power: 118,
    accuracy: 90,
    spCost: 18,
    statusChance: 0.25,
    statusEffect: 'freeze',
    description: 'Absolute-zero tempest beam.',
  },
  arrow_of_artemis: {
    id: 'arrow_of_artemis',
    name: 'Arrow of Artemis',
    element: 'Water',
    category: 'special',
    power: 120,
    accuracy: 95,
    spCost: 19,
    statusChance: 0.25,
    statusEffect: 'sleep',
    description: 'Luminous crescent arrow of ice and moonlight.',
  },
  // Plant / Nature
  poison_ivy: {
    id: 'poison_ivy',
    name: 'Poison Ivy',
    element: 'Plant',
    category: 'physical',
    power: 52,
    accuracy: 95,
    spCost: 5,
    statusChance: 0.25,
    statusEffect: 'poison',
    description: 'Venomous vine whip.',
  },
  thorn_spray: {
    id: 'thorn_spray',
    name: 'Flower Cannon',
    element: 'Plant',
    category: 'special',
    power: 84,
    accuracy: 95,
    spCost: 11,
    description: 'Focused solar-bloom blast.',
  },
  thorn_whip: {
    id: 'thorn_whip',
    name: 'Thorn Whip',
    element: 'Plant',
    category: 'physical',
    power: 114,
    accuracy: 94,
    spCost: 17,
    critBonus: 0.15,
    description: 'Razor-edged rose lash.',
  },
  // Electric
  super_shocker: {
    id: 'super_shocker',
    name: 'Super Shocker',
    element: 'Electric',
    category: 'special',
    power: 54,
    accuracy: 95,
    spCost: 5,
    statusChance: 0.2,
    statusEffect: 'paralyze',
    description: 'Crackling static discharge.',
  },
  mega_blaster: {
    id: 'mega_blaster',
    name: 'Mega Blaster',
    element: 'Electric',
    category: 'special',
    power: 82,
    accuracy: 92,
    spCost: 10,
    statusChance: 0.22,
    statusEffect: 'paralyze',
    description: 'Orb of compressed lightning.',
  },
  giga_blaster: {
    id: 'giga_blaster',
    name: 'Giga Blaster',
    element: 'Electric',
    category: 'special',
    power: 118,
    accuracy: 90,
    spCost: 18,
    statusChance: 0.25,
    statusEffect: 'paralyze',
    description: 'Thunderous horn cannon.',
  },
  diamond_storm: {
    id: 'diamond_storm',
    name: 'Diamond Storm',
    element: 'Electric',
    category: 'special',
    power: 96,
    accuracy: 95,
    spCost: 14,
    critBonus: 0.12,
    description: 'Crystalline leaf blades cut with voltage.',
  },
  // Wind
  air_shot: {
    id: 'air_shot',
    name: 'Air Shot',
    element: 'Wind',
    category: 'special',
    power: 50,
    accuracy: 100,
    spCost: 4,
    priority: 1,
    description: 'Quick pressurized wind burst. Strikes first.',
  },
  bunny_blast: {
    id: 'bunny_blast',
    name: 'Bunny Blast',
    element: 'Wind',
    category: 'special',
    power: 58,
    accuracy: 95,
    spCost: 5,
    description: 'Superheated air ring blast.',
  },
  shadow_wing: {
    id: 'shadow_wing',
    name: 'Shadow Wing',
    element: 'Wind',
    category: 'physical',
    power: 86,
    accuracy: 95,
    spCost: 11,
    critBonus: 0.15,
    description: 'Soaring razor-blade dive.',
  },
  gale_slash: {
    id: 'gale_slash',
    name: 'Vee Headbutt',
    element: 'Wind',
    category: 'physical',
    power: 56,
    accuracy: 95,
    spCost: 5,
    description: 'Acrobatic flying headbutt.',
  },
  // Earth
  rock_fist: {
    id: 'rock_fist',
    name: 'Quake Punch',
    element: 'Earth',
    category: 'physical',
    power: 68,
    accuracy: 95,
    spCost: 8,
    description: 'Shattering earthen blow.',
  },
  gaia_smash: {
    id: 'gaia_smash',
    name: 'Terra Crusher',
    element: 'Earth',
    category: 'physical',
    power: 98,
    accuracy: 90,
    spCost: 14,
    buff: { def: 1 },
    buffTarget: 'self',
    description: 'Seismic slam that also raises Defense.',
  },
  // Light / Holy
  hand_of_fate: {
    id: 'hand_of_fate',
    name: 'Hand of Fate',
    element: 'Light',
    category: 'special',
    power: 78,
    accuracy: 98,
    spCost: 10,
    description: 'Golden beam fired from a sacred gauntlet.',
  },
  heavens_gate: {
    id: 'heavens_gate',
    name: 'Heaven’s Gate',
    element: 'Light',
    category: 'special',
    power: 98,
    accuracy: 95,
    spCost: 15,
    critBonus: 0.12,
    description: 'Opens a radiant portal that purges foes.',
  },
  seven_heavens: {
    id: 'seven_heavens',
    name: 'Seven Heavens',
    element: 'Light',
    category: 'special',
    power: 124,
    accuracy: 92,
    spCost: 20,
    description: 'Seven spheres of searing celestial light.',
  },
  edens_javelin: {
    id: 'edens_javelin',
    name: 'Eden’s Javelin',
    element: 'Light',
    category: 'physical',
    power: 118,
    accuracy: 95,
    spCost: 18,
    description: 'Piercing lance of pure radiance.',
  },
  royal_saber: {
    id: 'royal_saber',
    name: 'Royal Saber',
    element: 'Light',
    category: 'physical',
    power: 116,
    accuracy: 95,
    spCost: 18,
    critBonus: 0.15,
    description: 'Sacred lance thrust of a Royal Knight.',
  },
  // Dark
  bada_boom: {
    id: 'bada_boom',
    name: 'Bada Boom',
    element: 'Dark',
    category: 'special',
    power: 52,
    accuracy: 95,
    spCost: 5,
    description: 'Mischievous dark fireball.',
  },
  touch_of_evil: {
    id: 'touch_of_evil',
    name: 'Touch of Evil',
    element: 'Dark',
    category: 'physical',
    power: 72,
    accuracy: 95,
    spCost: 8,
    statusChance: 0.2,
    statusEffect: 'poison',
    description: 'Extending claw steeped in shadow.',
  },
  night_raid: {
    id: 'night_raid',
    name: 'Night Raid',
    element: 'Dark',
    category: 'special',
    power: 88,
    accuracy: 95,
    spCost: 12,
    description: 'Swarm of shadow bats drains the target.',
  },
  double_impact: {
    id: 'double_impact',
    name: 'Double Impact',
    element: 'Dark',
    category: 'physical',
    power: 116,
    accuracy: 92,
    spCost: 18,
    critBonus: 0.2,
    description: 'Rapid twin shotgun barrage.',
  },
  phantom_pain: {
    id: 'phantom_pain',
    name: 'Phantom Pain',
    element: 'Dark',
    category: 'special',
    power: 114,
    accuracy: 94,
    spCost: 18,
    statusChance: 0.3,
    statusEffect: 'poison',
    description: 'Dark curse that corrodes foe data.',
  },
  catastrophe_cannon: {
    id: 'catastrophe_cannon',
    name: 'Catastrophe Cannon',
    element: 'Dark',
    category: 'special',
    power: 126,
    accuracy: 88,
    spCost: 22,
    description: 'Point-blank annihilation wave.',
  },
  // Steel / Machine
  metal_claw: {
    id: 'metal_claw',
    name: 'Metal Claw',
    element: 'Steel',
    category: 'physical',
    power: 62,
    accuracy: 95,
    spCost: 6,
    critBonus: 0.12,
    description: 'Tempered alloy slash.',
  },
  double_backhand: {
    id: 'double_backhand',
    name: 'Double Backhand',
    element: 'Steel',
    category: 'physical',
    power: 56,
    accuracy: 95,
    spCost: 5,
    description: 'Quick one-two boxing strike.',
  },
  gaoga_tornado: {
    id: 'gaoga_tornado',
    name: 'Spiral Blow',
    element: 'Steel',
    category: 'physical',
    power: 76,
    accuracy: 95,
    spCost: 9,
    description: 'High-speed corkscrew impact.',
  },
  full_moon_blaster: {
    id: 'full_moon_blaster',
    name: 'Full Moon Blaster',
    element: 'Steel',
    category: 'special',
    power: 122,
    accuracy: 92,
    spCost: 19,
    description: 'Concentrated chrome chest beam.',
  },
  mega_gatling: {
    id: 'mega_gatling',
    name: 'Mega Gargolaser',
    element: 'Steel',
    category: 'physical',
    power: 116,
    accuracy: 90,
    spCost: 18,
    description: 'Volley of heavy rapid-fire rounds.',
  },
  infinity_cannon: {
    id: 'infinity_cannon',
    name: 'Giga Cannon',
    element: 'Steel',
    category: 'special',
    power: 128,
    accuracy: 88,
    spCost: 21,
    description: 'Twin shoulder rail cannons unleash raw power.',
  },
  supreme_cannon: {
    id: 'supreme_cannon',
    name: 'Supreme Cannon',
    element: 'Steel',
    category: 'special',
    power: 134,
    accuracy: 94,
    spCost: 22,
    critBonus: 0.18,
    description: 'Absolute-zero cannon paired with transcendent blade.',
  },
  omega_blade: {
    id: 'omega_blade',
    name: 'Omega Blade',
    element: 'Light',
    category: 'physical',
    power: 136,
    accuracy: 94,
    spCost: 22,
    critBonus: 0.2,
    description: 'Legendary blade inscribed with initialization code.',
  },
  digitalize_soul: {
    id: 'digitalize_soul',
    name: 'Digitalize of Soul',
    element: 'Steel',
    category: 'special',
    power: 130,
    accuracy: 94,
    spCost: 21,
    critBonus: 0.15,
    description: 'Summons an energy vortex from another dimension.',
  },
  chrono_breaker: {
    id: 'chrono_breaker',
    name: 'Chrono Breaker',
    element: 'Dark',
    category: 'special',
    power: 134,
    accuracy: 90,
    spCost: 24,
    description: 'Rewrites time data to shatter the opponent.',
  },
};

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
