import type { CardType } from '../../types/api';

export type CrestPaletteKey = 'ember' | 'violet' | 'aqua';

export interface CrestPalette {
  key: CrestPaletteKey;
  name: string;
  tier: CardType;
  tierLabel: string;
  limitUsd: number;
  scoreRange: string;
  description: string;
  swatch: string;
  // RGB tuples normalized 0..1 for WebGL shader
  skyTop: [number, number, number];
  skyMid: [number, number, number];
  skyHorizon: [number, number, number];
  waterDeep: [number, number, number];
  waterShallow: [number, number, number];
  ringColor: [number, number, number];
  accentHex: string;
  cardGradient: string;
  cardBackGradient: string;
  cardRim: string;
  cardGlow: string;
  buttonBg: string;
  buttonHover: string;
}

export const CREST_PALETTES: Record<CrestPaletteKey, CrestPalette> = {
  ember: {
    key: 'ember',
    name: 'Ember',
    tier: 'PLATINUM',
    tierLabel: 'Platinum',
    limitUsd: 40000,
    scoreRange: 'Score 500+',
    description: 'Obsidian titanium finish crafted for high-limit travel and dining.',
    swatch: 'linear-gradient(135deg, #fb923c 0%, #c2410c 55%, #1c1917 100%)',
    skyTop: [0.05, 0.04, 0.09],
    skyMid: [0.29, 0.11, 0.12],
    skyHorizon: [0.96, 0.52, 0.24],
    waterDeep: [0.04, 0.03, 0.06],
    waterShallow: [0.42, 0.16, 0.12],
    ringColor: [1.0, 0.72, 0.44],
    accentHex: '#fb923c',
    cardGradient:
      'radial-gradient(120% 100% at 15% 10%, rgba(251,146,60,0.44) 0%, rgba(124,45,18,0.32) 38%, rgba(15,12,18,0.96) 78%)',
    cardBackGradient:
      'linear-gradient(155deg, rgba(24,18,22,0.98) 0%, rgba(67,20,7,0.92) 55%, rgba(15,12,18,0.98) 100%)',
    cardRim: 'rgba(253, 186, 116, 0.55)',
    cardGlow: 'rgba(251, 146, 60, 0.34)',
    buttonBg: 'bg-orange-400 text-slate-950',
    buttonHover: 'hover:bg-orange-300',
  },
  violet: {
    key: 'violet',
    name: 'Violet',
    tier: 'GOLD',
    tierLabel: 'Gold',
    limitUsd: 20000,
    scoreRange: 'Score 300–499',
    description: 'Dusk amethyst finish tuned for elevated everyday spending.',
    swatch: 'linear-gradient(135deg, #c084fc 0%, #6d28d9 55%, #0f1024 100%)',
    skyTop: [0.04, 0.03, 0.10],
    skyMid: [0.20, 0.10, 0.36],
    skyHorizon: [0.76, 0.46, 0.96],
    waterDeep: [0.03, 0.03, 0.09],
    waterShallow: [0.25, 0.14, 0.42],
    ringColor: [0.88, 0.68, 1.0],
    accentHex: '#c084fc',
    cardGradient:
      'radial-gradient(120% 100% at 15% 10%, rgba(192,132,252,0.45) 0%, rgba(91,33,182,0.36) 40%, rgba(13,10,28,0.96) 80%)',
    cardBackGradient:
      'linear-gradient(155deg, rgba(20,16,38,0.98) 0%, rgba(76,29,149,0.9) 55%, rgba(13,10,28,0.98) 100%)',
    cardRim: 'rgba(216, 180, 254, 0.55)',
    cardGlow: 'rgba(192, 132, 252, 0.34)',
    buttonBg: 'bg-purple-300 text-slate-950',
    buttonHover: 'hover:bg-purple-200',
  },
  aqua: {
    key: 'aqua',
    name: 'Aqua',
    tier: 'VISA',
    tierLabel: 'VISA',
    limitUsd: 10000,
    scoreRange: 'Score 150–299',
    description: 'Deep ocean finish built for simple, seamless global payments.',
    swatch: 'linear-gradient(135deg, #22d3ee 0%, #0369a1 55%, #08121f 100%)',
    skyTop: [0.02, 0.05, 0.10],
    skyMid: [0.06, 0.22, 0.34],
    skyHorizon: [0.24, 0.80, 0.88],
    waterDeep: [0.01, 0.04, 0.08],
    waterShallow: [0.07, 0.32, 0.42],
    ringColor: [0.58, 0.94, 0.98],
    accentHex: '#22d3ee',
    cardGradient:
      'radial-gradient(120% 100% at 15% 10%, rgba(34,211,238,0.40) 0%, rgba(3,105,161,0.36) 40%, rgba(7,16,28,0.96) 80%)',
    cardBackGradient:
      'linear-gradient(155deg, rgba(8,22,36,0.98) 0%, rgba(12,74,110,0.92) 55%, rgba(7,16,28,0.98) 100%)',
    cardRim: 'rgba(165, 243, 252, 0.55)',
    cardGlow: 'rgba(34, 211, 238, 0.30)',
    buttonBg: 'bg-cyan-300 text-slate-950',
    buttonHover: 'hover:bg-cyan-200',
  },
};

export const PALETTE_ORDER: CrestPaletteKey[] = ['ember', 'violet', 'aqua'];

export function isCrestPaletteKey(val: string | null): val is CrestPaletteKey {
  return val === 'ember' || val === 'violet' || val === 'aqua';
}
