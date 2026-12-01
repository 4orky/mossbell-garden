// Mossbell Garden — everything the player sees: the sky, the beds, the crops
// at each of their five stages, the gardener with the watering can, the
// season calendar, the seed and harvest inventories, and the tooltips.
// All art is drawn with canvas paths (no image files), in the garden's own
// palette, so the game is one self-contained set of static files.
import {
  CROPS, CROP_BY_ID, GARDEN, PALETTE, QUESTS, SEASONS, SEASON_COLOURS,
  SEASON_LENGTH, SIDEBAR, VIEW_HEIGHT, VIEW_WIDTH, WEATHER_LABEL,
} from './config.js';
import {
  PLOT_COUNT, currentQuest, dayInSeason, harvestValue, seasonOfDay,
} from './world.js';

export const LAYOUT = {
  topBar: { height: 100 },
  endDayButton: { x: 1060, y: 24, w: 192, h: 52 },
  muteButton: { x: 992, y: 24, w: 52, h: 52 },
  calendar: { x: SIDEBAR.x, y: 112, w: SIDEBAR.width, h: 140 },
  seeds: { x: SIDEBAR.x, y: 264, w: SIDEBAR.width, h: 176 },
  harvest: { x: SIDEBAR.x, y: 452, w: SIDEBAR.width, h: 124 },
  can: { x: SIDEBAR.x, y: 588, w: SIDEBAR.width, h: 112 },
  pond: { x: 168, y: 648, w: 150, h: 56 },
  gardener: { x: 44, y: 636 },
  message: { x: 340, y: 676 },
};

const SEED_ROW_HEIGHT = 24;

/** Rectangle of plot `index` (0–15: bed = index / 4, column = index % 4). */
export function plotRect(index) {
  const bed = Math.floor(index / 4);
  const col = index % 4;
  const plotW = (GARDEN.bedWidth - GARDEN.plotMargin * 2 - GARDEN.plotGap * 3) / 4;
  const plotH = GARDEN.bedHeight - GARDEN.plotMargin * 2;
  return {
    x: GARDEN.x + GARDEN.plotMargin + col * (plotW + GARDEN.plotGap),
    y: GARDEN.y + bed * (GARDEN.bedHeight + GARDEN.bedGap) + GARDEN.plotMargin,
    w: plotW,
    h: plotH,
  };
}

/** Rectangle of seed row `i` (0–5) in the sidebar seed inventory. */
export function seedRowRect(i) {
  const panel = LAYOUT.seeds;
  return { x: panel.x + 10, y: panel.y + 30 + i * SEED_ROW_HEIGHT, w: panel.w - 20, h: SEED_ROW_HEIGHT - 2 };
}

export function seedBuyRect(i) {
  const row = seedRowRect(i);
  return { x: row.x + row.w - 58, y: row.y + 2, w: 56, h: row.h - 4 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function coin(ctx, x, y, r) {
  ctx.fillStyle = '#f2b544';
  ellipse(ctx, x, y, r, r);
  ctx.fill();
  ctx.strokeStyle = '#b97f1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#b97f1e';
  ctx.font = `bold ${Math.round(r * 1.1)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 0.5);
}

// ---- crops: one drawing per stage, each crop recognisable from stage 1 ----

function drawLeaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStem(ctx, x, baseY, height, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + 3, baseY - height / 2, x, baseY - height);
  ctx.stroke();
}

/** Draw `crop` at `stage` (0–4) centred on (cx, groundY), about `size` tall. */
export function drawCrop(ctx, crop, stage, cx, groundY, size) {
  const s = size / 96;
  if (stage === 0) {
    ctx.fillStyle = '#5d3a22';
    for (const [dx, dy] of [[-14, -4], [0, 2], [14, -3]]) {
      ellipse(ctx, cx + dx * s, groundY - 8 * s + dy * s, 3.5 * s, 2.5 * s);
      ctx.fill();
    }
    return;
  }
  const topY = groundY - (stage >= 3 ? 58 : stage === 2 ? 44 : 30) * s;
  drawStem(ctx, cx, groundY - 6 * s, (groundY - 6 * s - topY), crop.leaf);
  if (stage === 1) {
    drawLeaf(ctx, cx, groundY - 16 * s, 22 * s, -0.6, crop.leaf);
    drawLeaf(ctx, cx, groundY - 16 * s, 22 * s, Math.PI + 0.6, crop.leaf);
    return;
  }
  drawLeaf(ctx, cx, groundY - 22 * s, 26 * s, -0.7, crop.leaf);
  drawLeaf(ctx, cx, groundY - 22 * s, 26 * s, Math.PI + 0.7, crop.leaf);
  drawLeaf(ctx, cx, groundY - 34 * s, 20 * s, -0.4, crop.leaf);
  drawLeaf(ctx, cx, groundY - 34 * s, 20 * s, Math.PI + 0.4, crop.leaf);
  if (stage === 2) return;
  if (stage === 3) {
    // A closed bud in the crop's petal colour.
    ctx.fillStyle = crop.petal;
    ellipse(ctx, cx, topY - 4 * s, 9 * s, 12 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    return;
  }
  // Stage 4 — mature: each crop shows its own harvest.
  if (crop.id === 'sunpetal') {
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 16 * s, topY - 6 * s + Math.sin(a) * 16 * s, 9 * s, 6 * s);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, topY - 6 * s, 10 * s, 10 * s);
    ctx.fill();
    ctx.fillStyle = '#7a4a12';
    ctx.font = `bold ${Math.round(10 * s)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('• •', cx, topY - 6 * s);
  } else if (crop.id === 'moonberry') {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-16, -8], [0, -16], [16, -8], [-8, 4], [10, 2]]) {
      ellipse(ctx, cx + dx * s, topY + dy * s, 7 * s, 7 * s);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ellipse(ctx, cx - 3 * s, topY - 19 * s, 2 * s, 2 * s);
    ctx.fill();
  } else if (crop.id === 'cloudbean') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, groundY - 40 * s);
    ctx.quadraticCurveTo(cx + 18 * s, groundY - 58 * s, cx + 4 * s, groundY - 66 * s);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-12, -46], [10, -56], [-2, -62]]) {
      ellipse(ctx, cx + dx * s, groundY + dy * s, 6 * s, 10 * s);
      ctx.fill();
    }
  } else if (crop.id === 'embercarrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 11 * s, groundY - 34 * s);
    ctx.quadraticCurveTo(cx - 13 * s, groundY - 8 * s, cx, groundY - 2 * s);
    ctx.quadraticCurveTo(cx + 13 * s, groundY - 8 * s, cx + 11 * s, groundY - 34 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d96a1e';
    ctx.lineWidth = 1.5;
    for (const dy of [-26, -18]) {
      ctx.beginPath();
      ctx.moveTo(cx - 8 * s, groundY + dy * s);
      ctx.lineTo(cx + 8 * s, groundY + dy * s);
      ctx.stroke();
    }
  } else if (crop.id === 'frostturnip') {
    ctx.fillStyle = crop.fruit;
    ellipse(ctx, cx, groundY - 16 * s, 15 * s, 13 * s);
    ctx.fill();
    ctx.strokeStyle = '#c9d9ea';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-6, -20], [5, -12], [-2, -22]]) {
      ellipse(ctx, cx + dx * s, groundY + dy * s, 2.5 * s, 2.5 * s);
      ctx.fill();
    }
  } else if (crop.id === 'starsquash') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = (i % 2 === 0 ? 20 : 9) * s;
      const px = cx + Math.cos(a) * r;
      const py = groundY - 18 * s + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a4d12';
    ellipse(ctx, cx, groundY - 18 * s, 3 * s, 3 * s);
    ctx.fill();
  }
  // Ready-to-harvest glow.
  ctx.strokeStyle = 'rgba(233,161,59,0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ellipse(ctx, cx, groundY - 30 * s, 34 * s, 34 * s);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e9a13b';
  const sx = cx + 30 * s;
  const sy = topY - 26 * s;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 7 * s);
  ctx.quadraticCurveTo(sx, sy, sx + 7 * s, sy);
  ctx.quadraticCurveTo(sx, sy, sx, sy + 7 * s);
  ctx.quadraticCurveTo(sx, sy, sx - 7 * s, sy);
  ctx.quadraticCurveTo(sx, sy, sx, sy - 7 * s);
  ctx.fill();
}

// ---- the gardener and the watering can ----

function drawWateringCan(ctx, x, y, scale, tilt, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  ctx.fillStyle = '#7fa8c9';
  roundRect(ctx, -16, -12, 34, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#5b7f9e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(38, -14);
  ctx.lineTo(38, -2);
  ctx.lineTo(18, 4);
  ctx.closePath();
  ctx.fillStyle = '#7fa8c9';
  ctx.fill();
  ctx.fillStyle = '#5b7f9e';
  ellipse(ctx, 40, -8, 5, 4);
  ctx.fill();
  ctx.fillStyle = '#9ec4de';
  roundRect(ctx, -22, -18, 10, 8, 3);
  ctx.fill();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = 'rgba(126,180,220,0.85)';
    for (let i = 0; i < 5; i += 1) {
      ellipse(ctx, x + 44 + i * 3, y + 8 + i * 9, 2.5, 4);
      ctx.fill();
    }
  }
}

function drawGardener(ctx, x, y, pouring) {
  // A small gardener in a straw hat and green apron, can in hand.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, x, y - 46, 13, 13);
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ellipse(ctx, x, y - 52, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#c98f2e';
  roundRect(ctx, x - 8, y - 62, 16, 9, 3);
  ctx.fill();
  ctx.fillStyle = '#4e7a37';
  roundRect(ctx, x - 12, y - 32, 24, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  roundRect(ctx, x - 8, y - 30, 16, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2f23';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('•  •', x, y - 48);
  drawWateringCan(ctx, x + 24, y - 16, 0.9, pouring ? -0.5 : -0.15, pouring);
}

// ---- panels ----

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, x + 12, y + 21);
  }
}

function drawCalendar(ctx, world) {
  const p = LAYOUT.calendar;
  const season = seasonOfDay(world.day);
  const day = dayInSeason(world.day);
  panel(ctx, p.x, p.y, p.w, p.h, 'Season Calendar');
  ctx.fillStyle = SEASON_COLOURS[season];
  ellipse(ctx, p.x + p.w - 108, p.y + 16, 7, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${season} · Day ${day} of ${SEASON_LENGTH}`, p.x + p.w - 12, p.y + 21);
  ctx.textAlign = 'left';
  const cellW = 34;
  const cellH = 30;
  const startX = p.x + 12;
  const startY = p.y + 36;
  for (let d = 1; d <= SEASON_LENGTH; d += 1) {
    const cx = startX + ((d - 1) % 5) * (cellW + 6);
    const cy = startY + Math.floor((d - 1) / 5) * (cellH + 6);
    const isToday = d === day;
    const isPast = d < day;
    ctx.fillStyle = isToday ? '#e9a13b' : isPast ? '#dcead2' : '#f4efe2';
    roundRect(ctx, cx, cy, cellW, cellH, 6);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#b97f1e' : PALETTE.panelEdge;
    ctx.lineWidth = isToday ? 2 : 1;
    ctx.stroke();
    ctx.fillStyle = isToday ? '#ffffff' : PALETTE.ink;
    ctx.font = `bold ${isToday ? 15 : 13}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isPast ? '✓' : String(d), cx + cellW / 2, cy + cellH / 2 + 1);
  }
  const nextSeason = SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`Next season: ${nextSeason} — plant for it now, or harvest what this one rewards.`, p.x + 12, p.y + p.h - 10);
}

function drawSeeds(ctx, world, ui) {
  const p = LAYOUT.seeds;
  panel(ctx, p.x, p.y, p.w, p.h, 'Seed Inventory');
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('click a row to plant · + to buy', p.x + p.w - 12, p.y + 21);
  ctx.textAlign = 'left';
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const count = world.seeds[crop.id] ?? 0;
    const selected = ui.tool === 'seed' && ui.crop === crop.id;
    const hovered = ui.hoverSeed === i;
    if (selected) {
      ctx.fillStyle = '#f7e3b0';
      roundRect(ctx, row.x, row.y, row.w, row.h, 5);
      ctx.fill();
      ctx.strokeStyle = '#e9a13b';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (hovered) {
      ctx.fillStyle = '#f6f1e4';
      roundRect(ctx, row.x, row.y, row.w, row.h, 5);
      ctx.fill();
    }
    ctx.fillStyle = crop.petal;
    ellipse(ctx, row.x + 24, row.y + row.h / 2, 6, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = count > 0 ? PALETTE.ink : '#b0a48c';
    ctx.font = `${selected ? 'bold ' : ''}13px sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${i + 1}  ${crop.name}`, row.x + 36, row.y + row.h / 2 + 1);
    ctx.fillText(`× ${count}`, row.x + 168, row.y + row.h / 2 + 1);
    ctx.fillStyle = PALETTE.softInk;
    ctx.font = '11px sans-serif';
    ctx.fillText(crop.seasons.join('/'), row.x + 210, row.y + row.h / 2 + 1);
    const buy = seedBuyRect(i);
    const afford = world.coins >= crop.seedCost;
    ctx.fillStyle = afford ? '#6a994e' : '#c9bda6';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+ ${crop.seedCost}¢`, buy.x + buy.w / 2, buy.y + buy.h / 2 + 1);
    ctx.textAlign = 'left';
  });
}

function drawHarvest(ctx, world) {
  const p = LAYOUT.harvest;
  panel(ctx, p.x, p.y, p.w, p.h, 'Harvest Basket');
  const value = harvestValue(world);
  const held = CROPS.filter((c) => (world.harvest[c.id] ?? 0) > 0);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (held.length === 0) {
    ctx.fillStyle = PALETTE.softInk;
    ctx.fillText('Nothing harvested yet — ripe crops glow gold.', p.x + 12, p.y + 52);
  } else {
    // Two columns, two rows: four crops fit without being cut off.
    held.slice(0, 4).forEach((crop, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = p.x + 12 + col * 200;
      const y = p.y + 46 + row * 18;
      ctx.fillStyle = crop.petal;
      ellipse(ctx, x + 6, y - 4, 6, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(`${crop.name} ×${world.harvest[crop.id]}`, x + 16, y);
    });
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Basket value: ${value} coins`, p.x + 12, p.y + 90);
  const sell = { x: p.x + p.w - 122, y: p.y + p.h - 38, w: 110, h: 28 };
  ctx.fillStyle = value > 0 ? '#c66b4a' : '#c9bda6';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell harvest', sell.x + sell.w / 2, sell.y + 19);
  ctx.textAlign = 'left';
  LAYOUT.sellButton = sell;
}

function drawCan(ctx, world, ui) {
  const p = LAYOUT.can;
  panel(ctx, p.x, p.y, p.w, p.h, 'Watering Can');
  const selected = ui.tool === 'water';
  drawWateringCan(ctx, p.x + 46, p.y + 56, 1.5, selected ? -0.4 : -0.1, false);
  const bar = { x: p.x + 96, y: p.y + 44, w: 180, h: 18 };
  ctx.fillStyle = '#e8dfca';
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 9);
  ctx.fill();
  ctx.fillStyle = '#6fa8d8';
  const fillW = Math.max(0, (world.can / 8) * bar.w);
  if (fillW > 0) {
    roundRect(ctx, bar.x, bar.y, fillW, bar.h, 9);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`Water: ${world.can} / 8`, bar.x, bar.y + 34);
  const refill = { x: p.x + 292, y: p.y + 36, w: 106, h: 30 };
  ctx.fillStyle = '#6fa8d8';
  roundRect(ctx, refill.x, refill.y, refill.w, refill.h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Refill (R)', refill.x + refill.w / 2, refill.y + 20);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px sans-serif';
  ctx.fillText('Keys: 1–6 seeds · W water · H harvest · Space end day · M mute', p.x + 12, p.y + p.h - 12);
  LAYOUT.refillButton = refill;
}

function drawTopBar(ctx, world, ui) {
  ctx.fillStyle = '#fffdf6';
  ctx.fillRect(0, 0, VIEW_WIDTH, LAYOUT.topBar.height);
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(0, LAYOUT.topBar.height - 2, VIEW_WIDTH, 2);
  ctx.fillStyle = PALETTE.mossDark;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Mossbell Garden', 28, 46);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '14px sans-serif';
  const season = seasonOfDay(world.day);
  const quest = currentQuest(world);
  ctx.fillText(`Day ${world.day} · ${season} · ${WEATHER_LABEL[world.weather]} · ${quest.done ? 'Quest done ✓' : `Quest: ${quest.text} (${quest.progress}/${quest.count})`}`, 28, 76);
  // Coins.
  coin(ctx, 560, 40, 13);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${world.coins}`, 580, 48);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = PALETTE.softInk;
  ctx.fillText('coins', 580, 70);
  if (world.master) {
    // Beside the title, clear of the coins and the tool indicator.
    ctx.fillStyle = '#e9a13b';
    roundRect(ctx, 350, 18, 196, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ Master Gardener', 448, 38);
    ctx.textAlign = 'left';
  }
  // Tool indicator.
  const toolName = ui.tool === 'seed' ? `Seed: ${CROP_BY_ID[ui.crop].name}` : ui.tool === 'water' ? 'Watering can' : ui.tool === 'harvest' ? 'Harvest hands' : 'Shovel (clear)';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Tool: ${toolName}`, 968, 42);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px sans-serif';
  ctx.fillText('click a plot to use it', 968, 64);
  ctx.textAlign = 'left';
  // Mute button.
  const mute = LAYOUT.muteButton;
  ctx.fillStyle = '#efe7d3';
  roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♪', mute.x + mute.w / 2, mute.y + mute.h / 2 + 1);
  if (world.muted) {
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mute.x + 12, mute.y + mute.h - 12);
    ctx.lineTo(mute.x + mute.w - 12, mute.y + 12);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // End Day button.
  const b = LAYOUT.endDayButton;
  ctx.fillStyle = '#6a994e';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('End Day', b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawBed(ctx, world, ui, bed) {
  const bedY = GARDEN.y + bed * (GARDEN.bedHeight + GARDEN.bedGap);
  ctx.fillStyle = PALETTE.bedWood;
  roundRect(ctx, GARDEN.x, bedY, GARDEN.bedWidth, GARDEN.bedHeight, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.bedWoodDark;
  roundRect(ctx, GARDEN.x, bedY + GARDEN.bedHeight - 10, GARDEN.bedWidth, 10, 5);
  ctx.fill();
  for (let col = 0; col < 4; col += 1) {
    const index = bed * 4 + col;
    const plot = world.plots[index];
    const r = plotRect(index);
    const hovered = ui.hoverPlot === index;
    ctx.fillStyle = plot.moisture > 0 ? PALETTE.soilMoist : PALETTE.soilDry;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (hovered) {
      ctx.strokeStyle = '#e9a13b';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Moisture drops, tucked in the plot's bottom-left corner so they never
    // cover the crop or the floater text above it.
    if (plot.moisture > 0) {
      ctx.fillStyle = 'rgba(126,180,220,0.9)';
      for (let i = 0; i < plot.moisture; i += 1) {
        ellipse(ctx, r.x + 16 + i * 13, r.y + r.h - 14, 3, 4.5);
        ctx.fill();
      }
    }
    const cx = r.x + r.w / 2;
    const groundY = r.y + r.h - 10;
    if (plot.withered) {
      ctx.strokeStyle = '#8a7a5a';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 12, groundY - 4);
      ctx.lineTo(cx + 10, groundY - 34);
      ctx.moveTo(cx + 12, groundY - 4);
      ctx.lineTo(cx - 8, groundY - 30);
      ctx.stroke();
      ctx.fillStyle = '#8a7a5a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('withered — click to clear', cx, r.y + 16);
      ctx.textAlign = 'left';
    } else if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      drawCrop(ctx, crop, plot.stage, cx, groundY, 96);
    }
    // Stage pips.
    if (plot.crop && !plot.withered) {
      for (let s = 0; s < 5; s += 1) {
        ctx.fillStyle = s <= plot.stage ? '#e9a13b' : 'rgba(255,255,255,0.45)';
        ellipse(ctx, r.x + r.w / 2 - 24 + s * 12, r.y + r.h - 5, 4, 4);
        ctx.fill();
      }
    }
  }
}

function drawBottomStrip(ctx, world, ui) {
  const pouring = ui.watering && ui.watering.t > 0;
  drawGardener(ctx, LAYOUT.gardener.x, LAYOUT.gardener.y, pouring);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Moss', LAYOUT.gardener.x, LAYOUT.gardener.y + 16);
  ctx.textAlign = 'left';
  // The pond: click it to refill the can.
  const pond = LAYOUT.pond;
  ctx.fillStyle = '#8ec6e8';
  ellipse(ctx, pond.x + pond.w / 2, pond.y + pond.h / 2, pond.w / 2, pond.h / 2);
  ctx.fill();
  ctx.fillStyle = '#6fa8d8';
  ellipse(ctx, pond.x + pond.w / 2, pond.y + pond.h / 2 + 4, pond.w / 2 - 12, pond.h / 2 - 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('~ pond ~', pond.x + pond.w / 2, pond.y + pond.h / 2 + 4);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '11px sans-serif';
  ctx.fillText('click to refill', pond.x + pond.w / 2, pond.y + pond.h + 14);
  ctx.textAlign = 'left';
  // The message line.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '14px sans-serif';
  const msg = world.message.length > 92 ? `${world.message.slice(0, 92)}…` : world.message;
  ctx.fillText(msg, LAYOUT.message.x, LAYOUT.message.y);
}

function drawTooltip(ctx, world, ui) {
  // Only after a real mouse move: staged screenshots keep the gold hover
  // border but no tooltip, so the tooltip never hides a crop in a frame.
  if (!ui.showTooltip) return;
  if (ui.hoverPlot < 0 || ui.hoverPlot >= PLOT_COUNT) return;
  const plot = world.plots[ui.hoverPlot];
  if (!plot.crop) return;
  const r = plotRect(ui.hoverPlot);
  const crop = CROP_BY_ID[plot.crop];
  let lines;
  if (plot.withered) {
    lines = [`${crop.name} — withered`, 'Click to clear the plot.'];
  } else if (plot.stage >= 4) {
    lines = [`${crop.name} — ripe!`, 'Click with the harvest tool to pick it.', `Sells for ${crop.sellPrice} coins.`];
  } else {
    const season = seasonOfDay(world.day);
    const rate = growthRateOf(crop, season);
    const remaining = Math.max(0, Math.ceil((4 * crop.daysPerStage - plot.progress) / rate));
    lines = [
      `${crop.name} — stage ${plot.stage + 1} of 5`,
      plot.moisture > 0 ? `Soil is moist (${plot.moisture}) — grows tonight.` : 'Soil is dry — water it to grow.',
      rate === 0 ? 'Too cold this season: it will not grow in Winter.' : `About ${remaining} watered day${remaining === 1 ? '' : 's'} to ripe.`,
    ];
  }
  const w = 250;
  const h = 22 + lines.length * 18;
  let x = r.x + r.w / 2 - w / 2;
  let y = r.y - h - 8;
  if (y < LAYOUT.topBar.height + 4) y = r.y + r.h + 8;
  x = Math.max(8, Math.min(VIEW_WIDTH - w - 8, x));
  ctx.fillStyle = 'rgba(58,47,35,0.94)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e8';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(lines[0], x + 10, y + 20);
  ctx.font = '12px sans-serif';
  for (let i = 1; i < lines.length; i += 1) ctx.fillText(lines[i], x + 10, y + 20 + i * 18);
}

function growthRateOf(crop, season) {
  if (season === 'Winter' && crop.id !== 'frostturnip') return 0;
  return crop.seasons.includes(season) ? 1 : 0.5;
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  for (const floater of world.floaters) {
    const r = plotRect(floater.plot);
    const alpha = Math.max(0, Math.min(1, floater.life));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#3a2f23';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(floater.text, r.x + r.w / 2, r.y + 18 + (floater.yOff ?? 0) - (1 - floater.life) * 26);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left';
}

/** Draw one frame of the garden. `ui` carries the tool, hover and animation state. */
export function render(ctx, world, ui) {
  // Sky and hills.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(ctx, 180, 60, 60, 16);
  ctx.fill();
  ellipse(ctx, 700, 44, 70, 14);
  ctx.fill();
  ctx.fillStyle = '#cfe3b8';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 580, 640, 630);
  ctx.quadraticCurveTo(960, 680, VIEW_WIDTH, 620);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();

  for (let bed = 0; bed < 4; bed += 1) drawBed(ctx, world, ui, bed);
  drawBottomStrip(ctx, world, ui);
  drawCalendar(ctx, world);
  drawSeeds(ctx, world, ui);
  drawHarvest(ctx, world);
  drawCan(ctx, world, ui);
  drawTopBar(ctx, world, ui);
  drawFloaters(ctx, world);
  drawTooltip(ctx, world, ui);

  // Watering droplets over the plot being watered right now.
  if (ui.watering && ui.watering.t > 0) {
    const r = plotRect(ui.watering.plot);
    ctx.fillStyle = 'rgba(126,180,220,0.9)';
    for (let i = 0; i < 6; i += 1) {
      const px = r.x + 20 + i * 24;
      const py = r.y + 10 + ((ui.watering.t * 40 + i * 13) % 40);
      ellipse(ctx, px, py, 2.5, 4);
      ctx.fill();
    }
  }
}
