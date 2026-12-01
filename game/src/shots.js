// Mossbell Garden — the screenshot scenes behind ?shot=cover|planting|
// harvest|winter. Each one plays the real rules forward from a fresh world
// for a fixed number of days, steered by a small farmer routine (refill,
// water, harvest the ripe, plant the day's plan, sell on sell days), so the
// frame is what a real game looks like at that moment and the same seed
// always grows the same frame. No state is invented for the camera.
import { CROP_BY_ID } from './config.js';
import {
  buySeed, createWorld, endDay, harvestPlot, plantPlot, refillCan,
  sellHarvest, waterPlot,
} from './world.js';

const SHOT_SEED = 7;

/** Morning routine: sell, harvest the ripe (except the kept show plots), buy seeds, plant the day's plan, water everything. Exported for testing. */
export function morning(world, plan) {
  const day = world.day;
  if ((plan.sellDays ?? []).includes(day)) sellHarvest(world);
  const keepActive = day >= (plan.keepFromDay ?? 1);
  for (let i = 0; i < 16; i += 1) {
    const plot = world.plots[i];
    if (plot.crop && !plot.withered && plot.stage >= 4 && !(keepActive && (plan.keep ?? []).includes(i))) {
      harvestPlot(world, i);
    }
  }
  // Buy only what today's planting plan needs (keeping a 5-coin reserve),
  // so the purse is never spent bare on day one and later days can replant.
  const todaysPlant = (plan.plant ?? {})[day] ?? [];
  const needed = {};
  for (const [, cropId] of todaysPlant) needed[cropId] = (needed[cropId] ?? 0) + 1;
  for (const [cropId, count] of Object.entries(needed)) {
    const crop = CROP_BY_ID[cropId];
    while ((world.seeds[cropId] ?? 0) < count && world.coins - crop.seedCost >= 5) buySeed(world, cropId);
  }
  for (const [index, cropId] of todaysPlant) {
    plantPlot(world, index, cropId);
  }
  // Spare seeds for the frame: bought on the plan's spare days only, so the
  // seed inventory reads as stocked rather than sold out.
  if ((plan.spareDays ?? []).includes(day)) {
    for (const [cropId, count] of Object.entries(plan.spare ?? {})) {
      const crop = CROP_BY_ID[cropId];
      while ((world.seeds[cropId] ?? 0) < count && world.coins - crop.seedCost >= 5) buySeed(world, cropId);
    }
  }
  const skip = day >= (plan.waterSkipFromDay ?? Infinity) ? (plan.waterSkip ?? []) : [];
  for (let i = 0; i < 16; i += 1) {
    const plot = world.plots[i];
    if (!plot.crop || plot.withered || plot.moisture >= 3 || skip.includes(i)) continue;
    if (world.can <= 0) refillCan(world);
    waterPlot(world, i);
  }
}

/** Play mornings and days until the start of `targetDay`, then one last morning. Exported for testing. */
export function runTo(world, targetDay, plan, onDay) {
  while (world.day < targetDay) {
    morning(world, plan);
    endDay(world);
    if (onDay) onDay(world);
  }
  morning(world, plan);
  if (onDay) onDay(world);
  return world;
}

const COVER_PLAN = {
  sellDays: [9],
  plant: {
    1: [[0, 'sunpetal'], [1, 'sunpetal'], [2, 'sunpetal'], [3, 'sunpetal'], [4, 'moonberry'], [5, 'moonberry']],
    5: [[0, 'sunpetal'], [1, 'sunpetal'], [12, 'embercarrot'], [13, 'embercarrot']],
    6: [[8, 'cloudbean'], [9, 'cloudbean']],
    9: [[1, 'sunpetal'], [2, 'sunpetal'], [3, 'sunpetal'], [4, 'moonberry'], [5, 'moonberry']],
    11: [[10, 'cloudbean'], [11, 'cloudbean'], [14, 'embercarrot'], [15, 'embercarrot']],
  },
  keep: [0],
  keepFromDay: 1,
  spareDays: [12],
  spare: { sunpetal: 2, moonberry: 1 },
};

const HARVEST_PLAN = {
  sellDays: [9, 19],
  plant: {
    ...COVER_PLAN.plant,
    13: [[0, 'sunpetal'], [1, 'sunpetal'], [4, 'moonberry'], [5, 'moonberry']],
    15: [[8, 'cloudbean'], [9, 'cloudbean'], [10, 'cloudbean'], [11, 'cloudbean']],
    21: [[0, 'starsquash'], [1, 'starsquash'], [2, 'starsquash'], [3, 'starsquash'], [4, 'starsquash'], [5, 'starsquash'], [8, 'embercarrot'], [9, 'embercarrot']],
    25: [[12, 'frostturnip'], [13, 'frostturnip']],
  },
  keep: [0, 1, 8, 12],
  keepFromDay: 28,
};

const WINTER_PLAN = {
  sellDays: [9, 19, 30],
  plant: {
    ...HARVEST_PLAN.plant,
    26: [[12, 'frostturnip'], [13, 'frostturnip'], [14, 'frostturnip'], [15, 'frostturnip']],
    29: [[12, 'frostturnip'], [13, 'frostturnip']],
    30: [[0, 'frostturnip'], [1, 'frostturnip'], [2, 'frostturnip'], [3, 'frostturnip']],
    // A Sunpetal planted on Winter day 1 and never watered: two dry days
    // wither it, so the winter frame shows the stakes of the season.
    31: [[4, 'sunpetal'], [5, 'sunpetal']],
  },
  keep: [12, 13],
  keepFromDay: 32,
  waterSkipFromDay: 31,
  waterSkip: [4, 5],
};

const PLANTING_PLAN = {
  plant: {
    1: [[0, 'sunpetal'], [1, 'sunpetal'], [2, 'sunpetal'], [3, 'sunpetal'], [4, 'moonberry'], [5, 'moonberry']],
    2: [[8, 'cloudbean'], [9, 'cloudbean']],
  },
  keep: [],
  spareDays: [2],
  spare: { sunpetal: 2, moonberry: 1 },
};

export const SHOT_PLANS = { cover: COVER_PLAN, planting: PLANTING_PLAN, harvest: HARVEST_PLAN, winter: WINTER_PLAN };
export const SHOT_DAYS = { cover: 12, planting: 2, harvest: 29, winter: 33 };

const SHOTS = {
  cover: { plan: COVER_PLAN, day: 12, tool: 'water', crop: 'sunpetal', hoverPlot: 0, watering: null },
  planting: { plan: PLANTING_PLAN, day: 2, tool: 'water', crop: 'cloudbean', hoverPlot: 8, watering: 8 },
  harvest: { plan: HARVEST_PLAN, day: 29, tool: 'harvest', crop: 'sunpetal', hoverPlot: 0, watering: null },
  winter: { plan: WINTER_PLAN, day: 33, tool: 'water', crop: 'frostturnip', hoverPlot: 0, watering: null },
};

/**
 * Stage the named scene in `world`/`ui` (any other name is the cover) and
 * return the world, ready for its first frame.
 */
export function stageShot(name, world, ui) {
  const shot = SHOTS[name] ?? SHOTS.cover;
  const fresh = createWorld(SHOT_SEED);
  Object.assign(world, fresh);
  runTo(world, shot.day, shot.plan);
  ui.tool = shot.tool;
  ui.crop = shot.crop;
  ui.hoverPlot = shot.hoverPlot;
  ui.showTooltip = false; // staged frames keep the hover border, no tooltip
  ui.watering = shot.watering === null ? null : { plot: shot.watering, t: 0.6 };
  world.floaters = []; // no "watered"/"+1" labels left over from staging
  world.message = shotMessage(name, world);
  return world;
}

function shotMessage(name, world) {
  if (name === 'planting') return 'Day 2 of Spring — fresh seeds in, can in hand.';
  if (name === 'harvest') return 'Day 9 of Autumn — squash and carrots ripe for the basket.';
  if (name === 'winter') return 'Day 3 of Winter — only Frost Turnips brave the cold.';
  return `Day ${world.day} of Summer — beds at every stage, can in hand.`;
}
