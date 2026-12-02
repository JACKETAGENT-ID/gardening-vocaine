// Crop catalogue for Rooftop Garden Co-op: each crop pays off on its own
// schedule, drinks a different amount of water, and loves one season best.

export const CROPS = {
  tomato: {
    id: 'tomato',
    name: 'Rooftop Tomato',
    icon: '🍅',
    seedPrice: 4,
    sellPrice: 12,
    growDays: 5,
    waterPerDay: 1,
    bestSeason: 'spring',
    blurb: 'Slow, thirsty, worth it',
  },
  beans: {
    id: 'beans',
    name: 'Balcony Beans',
    icon: '🫘',
    seedPrice: 2,
    sellPrice: 5,
    growDays: 3,
    waterPerDay: 1,
    bestSeason: 'summer',
    blurb: 'Quick cash crop',
  },
  strawberry: {
    id: 'strawberry',
    name: 'Sky Strawberry',
    icon: '🍓',
    seedPrice: 6,
    sellPrice: 20,
    growDays: 7,
    waterPerDay: 1,
    bestSeason: 'summer',
    blurb: 'A week of patience, big payoff',
  },
};

export const CROP_ORDER = ['tomato', 'beans', 'strawberry'];

// Growth stages shown on the beds: 0 seed, 1 sprout, 2 bush, 3 flowering, 4 ripe.
export const STAGE_NAMES = ['seed', 'sprout', 'bush', 'flowering', 'ripe'];

export function stageOf(crop, growth) {
  const frac = Math.min(1, growth / crop.growDays);
  if (frac <= 0) return 0;
  if (frac < 0.35) return 1;
  if (frac < 0.65) return 2;
  if (frac < 1) return 3;
  return 4;
}

// Yield of one ripe plot: base 2 fruit, +1 in its best season, +1 when a bee
// pollinated a neighbour (the co-op bonus that rewards planting in clusters).
export function yieldOf(plot, seasonId, beeBoost) {
  let n = 2;
  if (CROPS[plot.crop].bestSeason === seasonId) n += 1;
  if (beeBoost) n += 1;
  return n;
}
