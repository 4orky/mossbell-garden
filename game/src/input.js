// Mossbell Garden — mouse and keyboard: tools, planting, watering, harvest,
// buying seeds, selling, ending the day. Every click runs the real rules in
// world.js and plays the matching sound; nothing here invents state.
import { CROPS } from './config.js';
import { LAYOUT, plotRect, seedBuyRect, seedRowRect } from './render.js';
import {
  buySeed, clearPlot, endDay, harvestPlot, plantPlot, refillCan,
  saveWorld, sellHarvest, waterPlot,
} from './world.js';
import { isMuted, setMuted, sfx, unlockAudio } from './audio.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function showMessage(world, message) {
  if (message) {
    world.message = message;
    sfx.error();
  }
}

/**
 * Wire the canvas to the world. `ui` is the shared interface state
 * ({ tool, crop, hoverPlot, hoverSeed, watering, mouse }), `onStateChange`
 * runs after any action (saving, status line) and `onEndDay` after a day ends.
 */
export function createInput(canvas, world, ui, onStateChange) {
  function act(fn) {
    const message = fn();
    if (message) showMessage(world, message);
    onStateChange();
  }

  function clickPlot(index) {
    const plot = world.plots[index];
    if (!plot) return;
    if (plot.withered) {
      act(() => clearPlot(world, index));
      sfx.click();
      return;
    }
    if (ui.tool === 'water') {
      const before = world.can;
      act(() => waterPlot(world, index));
      if (world.can < before) {
        ui.watering = { plot: index, t: 0.6 };
        sfx.water();
      }
    } else if (ui.tool === 'harvest') {
      const before = world.harvest[plot.crop] ?? 0;
      const hadQuest = world.questDone;
      act(() => harvestPlot(world, index));
      if ((world.harvest[plot.crop] ?? 0) > before || plot.crop === null) {
        if (world.questDone && !hadQuest) sfx.quest();
        else sfx.harvest();
      }
    } else if (ui.tool === 'clear') {
      act(() => clearPlot(world, index));
      sfx.click();
    } else {
      const hadCrop = !!plot.crop;
      act(() => plantPlot(world, index, ui.crop));
      if (!hadCrop && plot.crop) sfx.plant();
    }
  }

  function clickSeedRow(i, x, y) {
    const buy = seedBuyRect(i);
    if (inside(buy, x, y)) {
      const before = world.seeds[CROPS[i].id];
      act(() => buySeed(world, CROPS[i].id));
      if (world.seeds[CROPS[i].id] > before) sfx.coin();
      return;
    }
    ui.tool = 'seed';
    ui.crop = CROPS[i].id;
    sfx.click();
    onStateChange();
  }

  function handleClick(x, y) {
    unlockAudio();
    if (inside(LAYOUT.endDayButton, x, y)) {
      endDay(world);
      sfx.newDay();
      saveWorld(world);
      onStateChange();
      return;
    }
    if (inside(LAYOUT.muteButton, x, y)) {
      setMuted(!isMuted());
      world.muted = isMuted();
      onStateChange();
      return;
    }
    if (inside(LAYOUT.pond, x, y) || (LAYOUT.refillButton && inside(LAYOUT.refillButton, x, y))) {
      const before = world.can;
      act(() => refillCan(world));
      if (world.can > before) sfx.water();
      return;
    }
    if (LAYOUT.sellButton && inside(LAYOUT.sellButton, x, y)) {
      const before = world.coins;
      act(() => sellHarvest(world));
      if (world.coins > before) sfx.coin();
      return;
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(seedRowRect(i), x, y)) {
        clickSeedRow(i, x, y);
        return;
      }
    }
    for (let i = 0; i < 16; i += 1) {
      if (inside(plotRect(i), x, y)) {
        clickPlot(i);
        return;
      }
    }
  }

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(event);
    handleClick(x, y);
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    ui.mouse = { x, y };
    ui.showTooltip = true;
    ui.hoverPlot = -1;
    ui.hoverSeed = -1;
    for (let i = 0; i < 16; i += 1) {
      if (inside(plotRect(i), x, y)) ui.hoverPlot = i;
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(seedRowRect(i), x, y)) ui.hoverSeed = i;
    }
    canvas.style.cursor = ui.hoverPlot >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    ui.hoverPlot = -1;
    ui.hoverSeed = -1;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      ui.tool = 'seed';
      ui.crop = CROPS[Number(key) - 1].id;
      sfx.click();
      onStateChange();
    } else if (key === 'w') {
      ui.tool = 'water';
      sfx.click();
      onStateChange();
    } else if (key === 'h') {
      ui.tool = 'harvest';
      sfx.click();
      onStateChange();
    } else if (key === 'x') {
      ui.tool = 'clear';
      sfx.click();
      onStateChange();
    } else if (key === 'r') {
      act(() => refillCan(world));
      onStateChange();
    } else if (key === 'm') {
      setMuted(!isMuted());
      world.muted = isMuted();
      onStateChange();
    } else if (key === ' ') {
      event.preventDefault();
      endDay(world);
      sfx.newDay();
      saveWorld(world);
      onStateChange();
    }
  });
}
