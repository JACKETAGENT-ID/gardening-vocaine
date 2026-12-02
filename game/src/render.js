// Canvas rendering for Rooftop Garden Co-op: the city skyline, the wooden
// rooftop deck, beds with crops at every growth stage, drifting bees, the
// building's moving shadow, and the watering can held over the beds.

import { CROPS, stageOf } from './crops.js';
import { shadowCovers } from './seasons.js';
import { BED_COUNT, PLOTS_PER_BED } from './garden.js';

const W = 780;
const H = 470;
const SKY_H = 150;
const DECK_Y = SKY_H;
const BED_W = 226;
const BED_H = 132;
const BED_GAP_X = 12;
const BED_GAP_Y = 14;
const BED_X0 = 14;
const BED_Y0 = DECK_Y + 18;

export function bedRect(bed) {
  const col = bed % 3;
  const row = Math.floor(bed / 3);
  return {
    x: BED_X0 + col * (BED_W + BED_GAP_X),
    y: BED_Y0 + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function plotRect(bed, slot) {
  const b = bedRect(bed);
  const pw = (b.w - 16) / PLOTS_PER_BED;
  return { x: b.x + 8 + slot * pw, y: b.y + 8, w: pw - 4, h: b.h - 16 };
}

export function plotAtPoint(garden, x, y) {
  for (let bed = 0; bed < BED_COUNT; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      const r = plotRect(bed, slot);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { bed, slot };
    }
  }
  return null;
}

function drawSkyline(ctx, garden) {
  const sky = ctx.createLinearGradient(0, 0, 0, SKY_H);
  sky.addColorStop(0, '#8ec9e8');
  sky.addColorStop(1, '#fde9b8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, SKY_H);
  // Sun, placed by the time of day.
  const sunX = 90 + garden.timeOfDay * 600;
  const sunY = 34 + Math.sin(garden.timeOfDay * Math.PI) * 26;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fill();
  // City skyline silhouettes with lit windows.
  const towers = [
    [0, 96, 62, 58], [66, 70, 54, 84], [124, 108, 70, 46], [198, 82, 48, 72],
    [250, 112, 78, 42], [332, 66, 56, 88], [392, 100, 64, 54], [460, 78, 50, 76],
    [514, 108, 72, 46], [590, 88, 58, 66], [652, 104, 66, 50], [722, 74, 58, 80],
  ];
  for (const [x, top, w, h] of towers) {
    ctx.fillStyle = '#5d7a94';
    ctx.fillRect(x, top, w, SKY_H - top);
    ctx.fillStyle = '#ffe9a8';
    for (let wy = top + 8; wy < SKY_H - 8; wy += 14) {
      for (let wx = x + 7; wx < x + w - 8; wx += 14) {
        if ((wx * 7 + wy * 13) % 23 < 9) ctx.fillRect(wx, wy, 5, 6);
      }
    }
  }
  // A few drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 30, 1], [520, 22, 0.8], [660, 44, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 22 * s, cy + 3, 22 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDeck(ctx) {
  ctx.fillStyle = '#a4713f';
  ctx.fillRect(0, DECK_Y, W, H - DECK_Y);
  ctx.strokeStyle = 'rgba(90,55,20,0.5)';
  ctx.lineWidth = 2;
  for (let y = DECK_Y + 22; y < H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Potted plants and a rain barrel dressing the deck edges.
  ctx.fillStyle = '#c96f2a';
  ctx.fillRect(8, DECK_Y + 8, 4, 0);
  drawBarrel(ctx, W - 66, DECK_Y + 238);
}

function drawBarrel(ctx, x, y) {
  ctx.fillStyle = '#6b8e4e';
  ctx.fillRect(x, y, 44, 58);
  ctx.fillStyle = '#557038';
  ctx.fillRect(x, y + 14, 44, 5);
  ctx.fillRect(x, y + 36, 44, 5);
  ctx.fillStyle = '#4a90c2';
  ctx.fillRect(x + 4, y + 4, 36, 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px Trebuchet MS, sans-serif';
  ctx.fillText('RAIN', x + 8, y + 52);
}

function drawCrop(ctx, crop, stage, cx, baseY, size) {
  const s = size / 40;
  ctx.lineWidth = 2 * s;
  if (stage === 0) {
    // Seed: two tiny leaves poking out of the soil.
    ctx.strokeStyle = '#3f7a34';
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx - 5 * s, baseY - 7 * s);
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + 5 * s, baseY - 7 * s);
    ctx.stroke();
    return;
  }
  // Stem.
  ctx.strokeStyle = '#3f7a34';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - 22 * s);
  ctx.stroke();
  // Leaves, more of them as the plant grows.
  ctx.fillStyle = stage >= 3 ? '#2f6b2a' : '#4d8f3f';
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.55;
    const lx = cx + Math.cos(a) * 11 * s;
    const ly = baseY - 12 * s + Math.sin(a) * 8 * s;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7 * s, 3.5 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    // Flowering: small white/yellow blossoms.
    ctx.fillStyle = '#fff3a0';
    for (const [fx, fy] of [[-8, -24], [7, -27], [0, -20]]) {
      ctx.beginPath();
      ctx.arc(cx + fx * s, baseY + fy * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) {
    // Ripe fruit, drawn per crop.
    const fruit = { tomato: '#e23b2e', beans: '#7a9e3f', strawberry: '#f04a7d' }[crop];
    ctx.fillStyle = fruit;
    const spots = crop === 'beans'
      ? [[-9, -14, 3], [8, -18, 3], [0, -10, 3]]
      : [[-9, -16, 5], [8, -20, 5], [0, -12, 5]];
    for (const [fx, fy, r] of spots) {
      ctx.beginPath();
      ctx.arc(cx + fx * s, baseY + fy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (crop === 'strawberry') {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(cx - 9 * s, baseY - 16 * s, 1.2 * s, 0, Math.PI * 2);
      ctx.arc(cx + 8 * s, baseY - 20 * s, 1.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBeds(ctx, garden, hover) {
  for (let bed = 0; bed < BED_COUNT; bed++) {
    const b = bedRect(bed);
    // Wooden bed frame.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, 6);
    // Soil.
    ctx.fillStyle = '#5d4023';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    // Shadow band over shaded beds.
    if (shadowCovers(bed, garden.timeOfDay)) {
      ctx.fillStyle = 'rgba(20,30,60,0.30)';
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      const r = plotRect(bed, slot);
      const plot = garden.plots[bed * PLOTS_PER_BED + slot];
      // Damp soil is darker.
      ctx.fillStyle = plot.water > 0 ? '#4a3018' : '#6b4a2c';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
      if (plot.crop !== null) {
        const stage = stageOf(CROPS[plot.crop], plot.growth);
        drawCrop(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 8, r.w * 1.2);
        if (stage === 4) {
          // Ripe glow so the player can spot the harvest at a glance.
          ctx.strokeStyle = '#ffd94d';
          ctx.lineWidth = 2;
          ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        }
        if (plot.bee) {
          ctx.fillStyle = '#ffd94d';
          ctx.font = 'bold 11px Trebuchet MS, sans-serif';
          ctx.fillText('🐝', r.x + r.w - 16, r.y + 14);
        }
      }
      if (hover && hover.bed === bed && hover.slot === slot) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      }
    }
    // Bed label.
    ctx.fillStyle = '#f7ead0';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.fillText(`BED ${bed + 1}`, b.x + 6, b.y + b.h - 6);
  }
}

function drawBees(ctx, garden) {
  for (const bee of garden.bees) {
    const x = bee.x * W;
    const y = SKY_H + 40 + bee.y * (H - SKY_H - 80);
    const px = x + (bee.tx - bee.x) * bee.t * 120;
    const py = y + (bee.ty - bee.y) * bee.t * 120;
    ctx.fillStyle = '#ffcf3d';
    ctx.beginPath();
    ctx.ellipse(px, py, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c2417';
    ctx.fillRect(px - 2, py - 4, 2, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(px - 1, py - 6, 4, 2.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The watering can held in the player's hand, tilted over a plot with
// droplets falling — the tool the screenshots must show in use.
export function drawWateringCan(ctx, x, y, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  // Body.
  ctx.fillStyle = '#4a90c2';
  ctx.beginPath();
  ctx.roundRect(-26, -14, 46, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#35719e';
  ctx.fillRect(-26, -14, 46, 6);
  // Spout.
  ctx.strokeStyle = '#35719e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(38, -22);
  ctx.stroke();
  // Rose head.
  ctx.fillStyle = '#2c5f86';
  ctx.beginPath();
  ctx.arc(40, -24, 7, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2c5f86';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-28, 0, 12, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = '#7fc4f0';
    for (let i = 0; i < 7; i++) {
      const dx = 34 + ((i * 13) % 22) - 8;
      const dy = -8 + ((i * 17) % 34);
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function renderGarden(ctx, garden, hover, canPos) {
  ctx.clearRect(0, 0, W, H);
  drawSkyline(ctx, garden);
  drawDeck(ctx);
  drawBeds(ctx, garden, hover);
  drawBees(ctx, garden);
  if (canPos) drawWateringCan(ctx, canPos.x, canPos.y, canPos.pouring);
  // Ripe-crop hint ribbon.
  const ripe = garden.plots.filter((p) => p.crop !== null && stageOf(CROPS[p.crop], p.growth) === 4).length;
  if (ripe > 0) {
    ctx.fillStyle = 'rgba(44,79,40,0.92)';
    ctx.fillRect(14, H - 22, 250, 20);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText(`✦ ${ripe} crop${ripe === 1 ? '' : 's'} ripe — pick with the Basket!`, 22, H - 8);
  }
}
