// Mossbell Garden — the rules: planting, watering, growth, harvest, seasons,
// quests and the coin economy. Rendering never touches these numbers except
// to draw them; every rule a screenshot shows runs through here.
import {
  CAN_CAPACITY, CROP_BY_ID, CROPS, MASTER_COINS, QUESTS, SEASONS,
  SEASON_LENGTH, START_COINS, WEATHERS, WITHER_DRY_DAYS,
} from './config.js';
import { mulberry32, pick } from './random.js';

export const PLOT_COUNT = 16; // 4 beds of 4 plots
export const STAGE_COUNT = 5; // seed, sprout, leafy, bud, mature (4 = ready)
export const SAVE_KEY = 'mossbell-garden-save-v1';

export function seasonOfDay(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function seasonIndexOfDay(day) {
  return Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
}

/** Growth per watered day: full in the crop's seasons, half out of season, none in Winter unless it is a Frost Turnip. */
export function growthRate(crop, season) {
  if (season === 'Winter' && crop.id !== 'frostturnip') return 0;
  return crop.seasons.includes(season) ? 1 : 0.5;
}

export function emptyPlot() {
  return { crop: null, stage: 0, progress: 0, moisture: 0, withered: false, dryDays: 0 };
}

export function createWorld(seed = 20261201) {
  const rnd = mulberry32(seed);
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
  }
  seeds.sunpetal = 4;
  seeds.moonberry = 2;
  seeds.cloudbean = 2;
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds,
    harvest,
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    can: CAN_CAPACITY,
    weather: 'sunny',
    tomorrowWeather: pick(rnd, WEATHERS),
    questProgress: 0,
    questDone: false,
    totalHarvested: 0,
    totalEarned: 0,
    master: false,
    message: 'Welcome to Mossbell Garden! Plant a seed to begin.',
    floaters: [],
    muted: false,
    // Not saved: the seeded roller lives only for this session.
    _rnd: rnd,
  };
}

function stageOf(plot) {
  const crop = CROP_BY_ID[plot.crop];
  if (!crop) return 0;
  return Math.min(STAGE_COUNT - 1, Math.floor(plot.progress / crop.daysPerStage));
}

function refreshStage(plot) {
  plot.stage = stageOf(plot);
}

/** Plant one seed of `cropId` in plot `index`. Returns a message or null. */
export function plantPlot(world, index, cropId) {
  const plot = world.plots[index];
  const crop = CROP_BY_ID[cropId];
  if (!plot || !crop) return null;
  if (plot.crop) return 'That plot is already planted.';
  if (plot.withered) return 'Clear the withered plant first.';
  if ((world.seeds[cropId] ?? 0) <= 0) return `No ${crop.name} seeds left — buy more below.`;
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.stage = 0;
  // A fresh seed starts in dry soil: it carries no moisture from whatever
  // grew here before, so the farmer must water it (and a winter planting
  // left dry will wither on schedule).
  plot.moisture = 0;
  plot.withered = false;
  plot.dryDays = 0;
  world.message = `Planted ${crop.name}. Keep its soil moist and it will grow.`;
  addFloater(world, index, 'planted');
  return null;
}

/** Water plot `index` from the can. Returns a message or null. */
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return null;
  if (plot.withered) return 'A withered plant cannot drink. Clear it first.';
  if (!plot.crop) return 'Nothing planted here to water.';
  if (world.can <= 0) return 'The can is empty — refill it at the pond (R).';
  if (plot.moisture >= 3) return 'This soil is already soaked.';
  world.can -= 1;
  plot.moisture = 3;
  plot.dryDays = 0;
  addFloater(world, index, 'watered');
  return null;
}

/** Harvest a mature crop from plot `index`. Returns a message or null. */
export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) return null;
  if (plot.withered) return 'Clear the withered plant first.';
  if (plot.stage < STAGE_COUNT - 1) {
    const crop = CROP_BY_ID[plot.crop];
    return `${crop.name} is not ripe yet — stage ${plot.stage + 1} of ${STAGE_COUNT}.`;
  }
  const crop = CROP_BY_ID[plot.crop];
  world.harvest[crop.id] = (world.harvest[crop.id] ?? 0) + 1;
  world.totalHarvested += 1;
  const season = seasonOfDay(world.day);
  const quest = QUESTS[season];
  if (quest.crop === crop.id) world.questProgress += 1;
  world.plots[index] = emptyPlot();
  world.message = `Harvested a ${crop.name}! It waits in the harvest basket.`;
  addFloater(world, index, `+1 ${crop.name}`);
  checkQuest(world);
  return null;
}

/** Clear a withered plant so the plot can be used again. */
export function clearPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.withered) return null;
  world.plots[index] = emptyPlot();
  world.message = 'Cleared the withered plant. The plot is ready again.';
  return null;
}

/** Refill the watering can at the pond. Free, always. */
export function refillCan(world) {
  if (world.can >= CAN_CAPACITY) return 'The can is already full.';
  world.can = CAN_CAPACITY;
  world.message = 'Can refilled at the pond. Eight good drinks.';
  return null;
}

/** Buy one seed of `cropId` with coins. Returns a message or null. */
export function buySeed(world, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return null;
  if (world.coins < crop.seedCost) return `A ${crop.name} seed costs ${crop.seedCost} coins — not enough yet.`;
  world.coins -= crop.seedCost;
  world.seeds[cropId] = (world.seeds[cropId] ?? 0) + 1;
  world.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return null;
}

/** Sell the whole harvest basket. Returns the coins earned. */
export function sellHarvest(world) {
  let earned = 0;
  for (const crop of CROPS) {
    const count = world.harvest[crop.id] ?? 0;
    earned += count * crop.sellPrice;
    world.harvest[crop.id] = 0;
  }
  if (earned <= 0) {
    world.message = 'The harvest basket is empty — nothing to sell yet.';
    return 0;
  }
  world.coins += earned;
  world.totalEarned += earned;
  world.message = `Sold the harvest for ${earned} coins!`;
  checkMaster(world);
  return earned;
}

function checkQuest(world) {
  const season = seasonOfDay(world.day);
  const quest = QUESTS[season];
  if (world.questDone || world.questProgress < quest.count) return;
  world.questDone = true;
  world.coins += quest.coinReward;
  world.seeds[quest.seedReward.id] = (world.seeds[quest.seedReward.id] ?? 0) + quest.seedReward.count;
  world.message = `Quest complete! +${quest.coinReward} coins and ${quest.seedReward.count} ${CROP_BY_ID[quest.seedReward.id].name} seeds.`;
  checkMaster(world);
}

function checkMaster(world) {
  if (!world.master && world.coins >= MASTER_COINS) {
    world.master = true;
    world.message = 'Master Gardener! You reached 120 coins — the garden is yours.';
  }
}

function addFloater(world, plotIndex, text) {
  // Stack same-plot floaters so "watered" and "+1 Sunpetal" never print on
  // top of each other.
  const same = world.floaters.filter((f) => f.plot === plotIndex);
  world.floaters.push({ plot: plotIndex, text, life: 1, yOff: same.length * 16 });
  if (world.floaters.length > 24) world.floaters.shift();
}

/**
 * End the day: moist plots grow, dry soil dries out, Winter withers
 * unwatered non-turnips, the weather rolls, and a new season brings a
 * fresh quest. Rain at the start of a rainy day soaks every plot free.
 */
export function endDay(world) {
  const season = seasonOfDay(world.day);
  for (const plot of world.plots) {
    if (!plot.crop || plot.withered) continue;
    const crop = CROP_BY_ID[plot.crop];
    if (plot.moisture > 0) {
      plot.progress += growthRate(crop, season);
      plot.moisture -= 1;
      plot.dryDays = 0;
    } else if (season === 'Winter' && crop.id !== 'frostturnip') {
      plot.dryDays += 1;
      if (plot.dryDays >= WITHER_DRY_DAYS) {
        plot.withered = true;
        plot.stage = 0;
      }
    }
    refreshStage(plot);
  }
  const oldSeason = season;
  world.day += 1;
  const newSeason = seasonOfDay(world.day);
  world.weather = world.tomorrowWeather;
  world.tomorrowWeather = pick(world._rnd, WEATHERS);
  if (world.weather === 'rainy') {
    for (const plot of world.plots) if (plot.crop && !plot.withered) plot.moisture = 3;
  }
  if (newSeason !== oldSeason) {
    world.questProgress = 0;
    world.questDone = false;
    world.message = `${newSeason} has arrived! A new quest waits on the board.`;
  } else if (world.weather === 'rainy') {
    world.message = `Day ${world.day} — rain soaks every bed, free of charge.`;
  } else {
    world.message = `Day ${world.day} of ${newSeason}. The beds are waiting.`;
  }
  // Floaters age in real time in main.js, not here.
  return world;
}

/** The quest the current season asks for, with live progress. */
export function currentQuest(world) {
  const quest = QUESTS[seasonOfDay(world.day)];
  return { ...quest, progress: world.questProgress, done: world.questDone };
}

export function harvestValue(world) {
  return CROPS.reduce((sum, c) => sum + (world.harvest[c.id] ?? 0) * c.sellPrice, 0);
}

export function saveWorld(world) {
  try {
    const { _rnd, floaters, ...rest } = world;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, floaters: [] }));
  } catch {
    // No storage (private mode, file://): the game still plays, it just
    // does not remember between visits.
  }
}

export function loadWorld() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data.day !== 'number' || !Array.isArray(data.plots)) return null;
    const world = createWorld(data.seed ?? 20261201);
    Object.assign(world, data, { floaters: [], _rnd: mulberry32(data.seed ?? 20261201) });
    return world;
  } catch {
    return null;
  }
}
