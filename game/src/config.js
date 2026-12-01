// Mossbell Garden — tuning, crops, seasons and quests.
// Every number the rules use lives here, so the balance is one file to read.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

export const SEASON_LENGTH = 10; // days per season
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLOURS = {
  Spring: '#8fce6e',
  Summer: '#f2b544',
  Autumn: '#d97b3f',
  Winter: '#8fc3e8',
};

export const CAN_CAPACITY = 8; // watering-can charges; the pond refills it free
export const START_COINS = 25;
export const MASTER_COINS = 120; // reaching this earns the Master Gardener badge
export const WITHER_DRY_DAYS = 2; // dry winter days before a non-turnip crop withers

// A crop: id, display name, colour identity, days of watered growth per stage
// (4 stages: seed, sprout, leafy, bud — mature is stage 4), seasons it likes,
// seed price and harvest sell price. Growth in its seasons is full speed,
// out of season half speed, and in Winter only Frost Turnip grows at all.
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', seedCost: 2, sellPrice: 5, daysPerStage: 1, seasons: ['Spring', 'Summer'], petal: '#ffd23e', leaf: '#4e9a3d', fruit: '#ff9d2e' },
  { id: 'moonberry', name: 'Moonberry', seedCost: 3, sellPrice: 6, daysPerStage: 1, seasons: ['Spring', 'Summer', 'Autumn', 'Winter'], petal: '#b388eb', leaf: '#3f7d5a', fruit: '#7b4fd0' },
  { id: 'cloudbean', name: 'Cloud Bean', seedCost: 2, sellPrice: 5, daysPerStage: 1, seasons: ['Summer'], petal: '#f5f1e6', leaf: '#5da24a', fruit: '#fff7d6' },
  { id: 'embercarrot', name: 'Ember Carrot', seedCost: 3, sellPrice: 9, daysPerStage: 2, seasons: ['Summer', 'Autumn'], petal: '#ff7a45', leaf: '#2f8f4e', fruit: '#ff8c2e' },
  { id: 'frostturnip', name: 'Frost Turnip', seedCost: 4, sellPrice: 8, daysPerStage: 1, seasons: ['Autumn', 'Winter'], petal: '#dcefff', leaf: '#7fb069', fruit: '#f2f7ff' },
  { id: 'starsquash', name: 'Star Squash', seedCost: 5, sellPrice: 14, daysPerStage: 2, seasons: ['Autumn'], petal: '#ffb347', leaf: '#3e7d32', fruit: '#ff7f2a' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// One quest per season: harvest the named crop that many times before the
// season ends. The reward is coins plus a few seeds of the next season's crop.
export const QUESTS = {
  Spring: { crop: 'sunpetal', count: 6, coinReward: 15, seedReward: { id: 'moonberry', count: 3 }, text: 'Harvest 6 Sunpetals' },
  Summer: { crop: 'cloudbean', count: 6, coinReward: 20, seedReward: { id: 'embercarrot', count: 3 }, text: 'Harvest 6 Cloud Beans' },
  Autumn: { crop: 'starsquash', count: 4, coinReward: 25, seedReward: { id: 'frostturnip', count: 3 }, text: 'Harvest 4 Star Squash' },
  Winter: { crop: 'frostturnip', count: 6, coinReward: 20, seedReward: { id: 'sunpetal', count: 3 }, text: 'Harvest 6 Frost Turnips' },
};

export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_LABEL = { sunny: 'Sunny', cloudy: 'Cloudy', rainy: 'Rainy' };

// Garden geometry: 4 beds, 4 plots each, drawn left of the sidebar.
export const GARDEN = { x: 28, y: 118, bedWidth: 786, bedHeight: 128, bedGap: 12, plotGap: 14, plotMargin: 12 };
export const SIDEBAR = { x: 842, width: 410 };
export const TOPBAR = { height: 100 };

// Palette — the garden's own: moss green, cream, terracotta, sky.
export const PALETTE = {
  skyTop: '#bfe6f2',
  skyBottom: '#fdf6e3',
  cream: '#faf3e3',
  panel: '#fffdf6',
  panelEdge: '#d9c9a8',
  ink: '#3a2f23',
  softInk: '#7a6a55',
  moss: '#6a994e',
  mossDark: '#4e7a37',
  soilDry: '#b98a5e',
  soilMoist: '#7a4a2b',
  bedWood: '#a9805a',
  bedWoodDark: '#8a6a45',
  terracotta: '#c66b4a',
  gold: '#e9a13b',
};
