// Rooftop Garden Co-op — main wiring: input, UI panels, day loop, and the
// demo states (?shot=cover|harvest|season) that stage screenshots of the
// game itself at its most complete.

import { CROPS, CROP_ORDER } from './crops.js';
import { seasonOf, dayInSeason, weatherOf, weatherIcon, seasonProgress, DAYS_PER_SEASON } from './seasons.js';
import {
  newGarden, plotAt, isRipe, plantSeed, waterPlot, harvestPlot, buySeed,
  updateBees, endDay, TANK_MAX,
} from './garden.js';
import { renderGarden, plotAtPoint } from './render.js';

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const garden = newGarden();

let tool = 'can';
let chosenSeed = 'tomato';
let hover = null;
let mouse = { x: 400, y: 300 };
let pouring = false;
let pourUntil = 0;

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

// ---- demo states: staged, playable states of the real game -------------
function stageCover() {
  garden.day = 6;
  garden.coins = 86;
  garden.water = 12;
  garden.seeds = { tomato: 4, beans: 6, strawberry: 2 };
  garden.harvest = { tomato: 3, beans: 5, strawberry: 1 };
  garden.harvestedTotal = 9;
  garden.bestDay = 64;
  const plan = [
    ['tomato', 0.2], ['beans', 2.2], ['strawberry', 1.1], ['tomato', 5],
    ['beans', 3], ['tomato', 3.4], ['strawberry', 0.4], ['beans', 1.5],
    ['tomato', 4.6], ['strawberry', 7], ['beans', 0.8], ['tomato', 2.6],
    ['strawberry', 3.2], ['beans', 3], ['tomato', 1.6], ['strawberry', 6.9],
    ['beans', 1.2], ['tomato', 3.8], ['strawberry', 2.4], ['beans', 2.99],
    ['tomato', 0.6], ['strawberry', 4.2], ['beans', 0.3], ['tomato', 5],
  ];
  garden.plots.forEach((plot, i) => {
    const [crop, growth] = plan[i];
    plot.crop = crop;
    plot.growth = growth;
    plot.water = i % 3 === 0 ? 2 : 1;
    plot.bee = i === 9 || i === 13;
  });
  garden.log = 'Day 6 — the rooftop is buzzing! Water the thirsty beds, pick what is ripe, and plant for Summer.';
}

function stageHarvest() {
  garden.day = 12;
  garden.coins = 148;
  garden.water = 16;
  garden.seeds = { tomato: 2, beans: 8, strawberry: 1 };
  garden.harvest = { tomato: 11, beans: 9, strawberry: 4 };
  garden.harvestedTotal = 24;
  garden.bestDay = 96;
  const plan = [
    ['tomato', 5], ['beans', 3], ['strawberry', 7], ['tomato', 5],
    ['beans', 3], ['tomato', 4.4], ['strawberry', 7], ['beans', 3],
    ['tomato', 5], ['strawberry', 7], ['beans', 2.4], ['tomato', 4.8],
    ['strawberry', 6.2], ['beans', 3], ['tomato', 2.1], ['strawberry', 7],
    ['beans', 3], ['tomato', 5], ['strawberry', 5.5], ['beans', 3],
    ['tomato', 4.2], ['strawberry', 7], ['beans', 1.1], ['tomato', 5],
  ];
  garden.plots.forEach((plot, i) => {
    const [crop, growth] = plan[i];
    plot.crop = crop;
    plot.growth = growth;
    plot.water = 1;
    plot.bee = i % 6 === 0;
  });
  tool = 'basket';
  garden.log = 'Harvest day! 9 crops are ripe — pick them with the Basket before the season turns.';
}

function stageSeason() {
  garden.day = 8; // first day of Summer
  garden.coins = 64;
  garden.water = 20;
  garden.seeds = { tomato: 5, beans: 3, strawberry: 4 };
  garden.harvest = { tomato: 6, beans: 4, strawberry: 0 };
  garden.harvestedTotal = 10;
  garden.bestDay = 64;
  const plan = [
    ['tomato', 1.2], ['beans', 0.5], ['strawberry', 0.9], ['tomato', 3.1],
    ['beans', 2.2], ['tomato', 2.8], ['strawberry', 2.6], ['beans', 1.8],
    ['tomato', 4.9], ['strawberry', 3.9], ['beans', 2.9], ['tomato', 0.4],
    ['strawberry', 1.4], ['beans', 0.2], ['tomato', 2.2], ['strawberry', 5.1],
    ['beans', 2.7], ['tomato', 3.6], ['strawberry', 0.6], ['beans', 1.9],
    ['tomato', 1.8], ['strawberry', 4.6], ['beans', 2.5], ['tomato', 3.3],
  ];
  garden.plots.forEach((plot, i) => {
    const [crop, growth] = plan[i];
    plot.crop = crop;
    plot.growth = growth;
    plot.water = 2;
    plot.bee = i === 4 || i === 15;
  });
  garden.log = '🍂 The season changed to Summer! Strawberries and beans peak now — the rain barrels are full.';
}

if (shotMode === 'cover') stageCover();
else if (shotMode === 'harvest') stageHarvest();
else if (shotMode === 'season') stageSeason();

// ---- UI panels ----------------------------------------------------------
const $ = (id) => document.getElementById(id);

function updateStats() {
  $('stat-day').textContent = garden.day;
  $('stat-season').textContent = seasonOf(garden.day).name;
  $('stat-coins').textContent = `${garden.coins} 🪙`;
  $('stat-water').textContent = `${garden.water} 💧 / ${TANK_MAX}`;
  $('stat-harvested').textContent = garden.harvestedTotal;
  $('stat-best').textContent = garden.bestDay;
  $('log').textContent = garden.log;
  const season = seasonOf(garden.day);
  $('weather-chip').textContent =
    `${weatherIcon(weatherOf(garden.day))} ${weatherOf(garden.day) === 'rain' ? 'Rainy — barrels filling' : 'Sunny — bees are out'} · Day ${dayInSeason(garden.day)} of ${season.name}`;
}

function renderSeeds() {
  const list = $('seed-list');
  list.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'seed-row' + (chosenSeed === id ? ' chosen' : '');
    row.innerHTML =
      `<span class="seed-icon">${crop.icon}</span>` +
      `<span class="seed-name">${crop.name}</span>` +
      `<span class="seed-meta">${crop.growDays}d · ${crop.sellPrice}🪙 · ${crop.blurb}</span>` +
      `<span class="seed-count">${garden.seeds[id]}</span>`;
    const buy = document.createElement('button');
    buy.textContent = `Buy ${crop.seedPrice}🪙`;
    buy.style.cssText = 'font:inherit;font-size:11px;padding:3px 7px;border-radius:8px;border:1px solid #c9a86a;background:#fff;cursor:pointer';
    buy.addEventListener('click', (ev) => {
      ev.stopPropagation();
      garden.log = buySeed(garden, id);
      refreshAll();
    });
    row.appendChild(buy);
    row.addEventListener('click', () => {
      chosenSeed = id;
      tool = 'trowel';
      selectTool('trowel');
      garden.log = `Trowel ready with ${crop.name} seeds — click an empty plot to plant.`;
      refreshAll();
    });
    list.appendChild(row);
  }
}

function renderHarvest() {
  const list = $('harvest-list');
  list.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML =
      `<span class="seed-icon">${crop.icon}</span>` +
      `<span class="seed-name">${crop.name}</span>` +
      `<span class="seed-meta">sold at ${crop.sellPrice} 🪙 each</span>` +
      `<span class="seed-count">${garden.harvest[id]}</span>`;
    list.appendChild(row);
  }
}

function renderCalendar() {
  const season = seasonOf(garden.day);
  $('cal-season').textContent = season.name;
  $('season-note').textContent = season.note;
  const cal = $('calendar');
  cal.innerHTML = '';
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const absDay = garden.day - dayInSeason(garden.day) + d;
    const cell = document.createElement('div');
    cell.className = 'cal-day' +
      (d === dayInSeason(garden.day) ? ' today' : '') +
      (d < dayInSeason(garden.day) ? ' past' : '');
    cell.innerHTML =
      `<span class="dow">${days[d - 1]}</span>` +
      `<span class="dnum">${d}</span>` +
      `<span class="wx">${weatherIcon(weatherOf(absDay))}</span>`;
    cal.appendChild(cell);
  }
  $('season-fill').style.width = `${Math.round(seasonProgress(garden.day) * 100)}%`;
}

function selectTool(next) {
  tool = next;
  for (const t of ['can', 'trowel', 'basket']) {
    $(`tool-${t}`).classList.toggle('selected', t === next);
  }
  const names = { can: 'Watering Can', trowel: 'Trowel', basket: 'Harvest Basket' };
  const hints = {
    can: '— click a bed to water it',
    trowel: `— click an empty plot to plant ${CROPS[chosenSeed].name}`,
    basket: '— click a ripe crop to pick it',
  };
  $('inhand-name').textContent = names[next];
  $('inhand-hint').textContent = hints[next];
  canvas.style.cursor = next === 'can' ? 'none' : 'crosshair';
}

function refreshAll() {
  updateStats();
  renderSeeds();
  renderHarvest();
  renderCalendar();
}

// ---- input --------------------------------------------------------------
for (const t of ['can', 'trowel', 'basket']) {
  $(`tool-${t}`).addEventListener('click', () => {
    selectTool(t);
    garden.log = t === 'can'
      ? 'Watering Can in hand — click a planted bed to water it.'
      : t === 'trowel'
        ? `Trowel in hand — click an empty plot to plant ${CROPS[chosenSeed].name}.`
        : 'Harvest Basket in hand — click a ripe crop to pick it.';
    refreshAll();
  });
}

canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  mouse.y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  hover = plotAtPoint(garden, mouse.x, mouse.y);
});

canvas.addEventListener('mouseleave', () => { hover = null; });

canvas.addEventListener('click', () => {
  const hit = plotAtPoint(garden, mouse.x, mouse.y);
  if (!hit) return;
  const plot = plotAt(garden, hit.bed, hit.slot);
  if (tool === 'can') {
    garden.log = waterPlot(garden, plot);
    pouring = true;
    pourUntil = performance.now() + 450;
  } else if (tool === 'trowel') {
    garden.log = plantSeed(garden, plot, chosenSeed);
  } else {
    garden.log = harvestPlot(garden, plot);
  }
  refreshAll();
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === '1') selectTool('can');
  else if (ev.key === '2') selectTool('trowel');
  else if (ev.key === '3') selectTool('basket');
  else if (ev.key === ' ') { ev.preventDefault(); doEndDay(); }
  refreshAll();
});

function doEndDay() {
  garden.log = endDay(garden);
  refreshAll();
}
$('end-day').addEventListener('click', doEndDay);

// ---- frame loop ---------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateBees(garden, dt);
  if (pouring && now > pourUntil) pouring = false;
  // Screenshot modes hold the can over a thirsty plot, mid-pour.
  let canPos = null;
  if (tool === 'can') {
    if (shotMode === 'cover') canPos = { x: 300, y: 330, pouring: true };
    else if (shotMode === 'season') canPos = { x: 545, y: 330, pouring: true };
    else canPos = { x: mouse.x, y: mouse.y, pouring };
  }
  renderGarden(ctx, garden, hover, canPos);
  requestAnimationFrame(frame);
}

selectTool(tool);
refreshAll();
requestAnimationFrame(frame);
