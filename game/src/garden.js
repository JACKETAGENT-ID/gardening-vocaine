// Garden state and rules for Rooftop Garden Co-op: planting, watering,
// growth between days, bees, shade and the harvest market.

import { CROPS, stageOf, yieldOf } from './crops.js';
import { seasonOf, weatherOf, shadowCovers, RAIN_BARREL_GAIN } from './seasons.js';

export const BED_COUNT = 6;
export const PLOTS_PER_BED = 4;
export const TANK_MAX = 20;

export function newGarden() {
  const plots = [];
  for (let bed = 0; bed < BED_COUNT; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      plots.push({ bed, slot, crop: null, growth: 0, water: 0, bee: false });
    }
  }
  return {
    day: 1,
    timeOfDay: 0.35,
    coins: 40,
    water: 10,
    seeds: { tomato: 3, beans: 4, strawberry: 2 },
    harvest: { tomato: 0, beans: 0, strawberry: 0 },
    harvestedTotal: 0,
    bestDay: 0,
    earnedToday: 0,
    plots,
    bees: [
      { x: 0.2, y: 0.3, tx: 0.6, ty: 0.5, t: 0 },
      { x: 0.7, y: 0.6, tx: 0.3, ty: 0.35, t: 0.4 },
      { x: 0.5, y: 0.2, tx: 0.8, ty: 0.7, t: 0.7 },
    ],
    log: 'Welcome to the rooftop! Plant seeds, keep the soil damp, and watch the bees work.',
  };
}

export function plotAt(garden, bed, slot) {
  return garden.plots[bed * PLOTS_PER_BED + slot];
}

export function isRipe(plot) {
  return plot.crop !== null && stageOf(CROPS[plot.crop], plot.growth) === 4;
}

// Plant the chosen seed on an empty plot. Seeds cost coins; empty plots are free.
export function plantSeed(garden, plot, cropId) {
  if (plot.crop !== null) return 'That plot is already planted.';
  if (garden.seeds[cropId] <= 0) return `No ${CROPS[cropId].name} seeds left — buy more at the market.`;
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.water = 1;
  plot.bee = false;
  return `${CROPS[cropId].icon} Planted ${CROPS[cropId].name}. Water it every day so it keeps growing.`;
}

// Water one plot: 1 unit from the tank, soil stays damp into the next day.
export function waterPlot(garden, plot) {
  if (plot.crop === null) return 'Nothing planted here to water.';
  if (garden.water <= 0) return 'The tank is empty! Wait for rain or end the day.';
  if (plot.water >= 2) return 'This soil is already soaked.';
  garden.water -= 1;
  plot.water = Math.min(2, plot.water + 1);
  return `💧 Watered the ${CROPS[plot.crop].name}. Damp soil carries into tomorrow.`;
}

// Harvest a ripe plot: fruit goes to the harvest inventory and sells at once.
export function harvestPlot(garden, plot) {
  if (!isRipe(plot)) {
    if (plot.crop === null) return 'Nothing to pick here yet.';
    return `The ${CROPS[plot.crop].name} is not ripe yet — give it another day.`;
  }
  const season = seasonOf(garden.day);
  const count = yieldOf(plot, season.id, plot.bee);
  const value = count * CROPS[plot.crop].sellPrice;
  garden.harvest[plot.crop] += count;
  garden.harvestedTotal += count;
  garden.coins += value;
  garden.earnedToday += value;
  const bonus = plot.bee ? ' 🐝 Bee-pollinated bonus!' : '';
  const name = CROPS[plot.crop].name;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 0;
  plot.bee = false;
  return `🧺 Picked ${count} ${name}${count > 1 ? 's' : ''} — sold for ${value} 🪙.${bonus}`;
}

// Buy one seed of a crop at the co-op market.
export function buySeed(garden, cropId) {
  const crop = CROPS[cropId];
  if (garden.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds (${crop.seedPrice} 🪙).`;
  garden.coins -= crop.seedPrice;
  garden.seeds[cropId] += 1;
  return `Bought 1 ${crop.name} seed for ${crop.seedPrice} 🪙.`;
}

// Bees drift between flowering beds; a bee resting on a bed pollinates it,
// so its neighbours yield +1 fruit when picked.
export function updateBees(garden, dt) {
  for (const bee of garden.bees) {
    bee.t += dt * 0.25;
    if (bee.t >= 1) {
      bee.t = 0;
      bee.x = bee.tx;
      bee.y = bee.ty;
      bee.tx = 0.15 + Math.random() * 0.7;
      bee.ty = 0.15 + Math.random() * 0.6;
    }
  }
  for (const plot of garden.plots) plot.bee = false;
  for (const bee of garden.bees) {
    const bx = bee.x * BED_COUNT;
    const bed = Math.max(0, Math.min(BED_COUNT - 1, Math.floor(bx)));
    const flowering = garden.plots.filter(
      (p) => p.bed === bed && p.crop !== null && stageOf(CROPS[p.crop], p.growth) >= 3,
    );
    if (flowering.length > 0) {
      for (const p of garden.plots) {
        if (Math.abs(p.bed - bed) <= 1 && p.crop !== null) p.bee = true;
      }
    }
  }
}

// End the day: crops grow (only if watered, half speed in the building's
// shadow), rain refills the barrels, soil dries a little, a new day begins.
export function endDay(garden) {
  const season = seasonOf(garden.day);
  const weather = weatherOf(garden.day);
  let grew = 0;
  let thirsty = 0;
  for (const plot of garden.plots) {
    if (plot.crop === null) continue;
    if (plot.water <= 0) { thirsty++; continue; }
    let speed = 1;
    if (shadowCovers(plot.bed, garden.timeOfDay)) speed = 0.5;
    plot.growth += speed;
    plot.water -= 1;
    grew++;
  }
  if (weather === 'rain') {
    garden.water = Math.min(TANK_MAX, garden.water + RAIN_BARREL_GAIN);
  }
  garden.bestDay = Math.max(garden.bestDay, garden.earnedToday);
  garden.earnedToday = 0;
  garden.day += 1;
  garden.timeOfDay = 0.35;
  const next = seasonOf(garden.day);
  let msg = `Day ${garden.day} — ${next.name}. ${grew} crop${grew === 1 ? '' : 's'} grew overnight.`;
  if (weather === 'rain') msg += ` 🌧️ Rain filled the barrels (+${RAIN_BARREL_GAIN} 💧).`;
  if (thirsty > 0) msg += ` ${thirsty} crop${thirsty === 1 ? '' : 's'} stayed dry and did not grow — water them!`;
  if (next.id !== season.id) msg += ` 🍂 The season changed to ${next.name}!`;
  garden.log = msg;
  return msg;
}
