// Mossbell Garden — boot, the frame loop, and the save. The game runs from
// static files with no network request: one canvas, one world, one loop.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, loadWorld, saveWorld } from './world.js';
import { setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const fresh = params.has('fresh');

const ui = {
  tool: 'water',
  crop: 'sunpetal',
  hoverPlot: -1,
  hoverSeed: -1,
  mouse: { x: -1, y: -1 },
  watering: null,
  showTooltip: false,
};

let world;
if (shotName) {
  world = createWorld(7);
  stageShot(shotName, world, ui);
} else {
  world = !fresh && loadWorld() ? loadWorld() : createWorld(20261201);
  if (world.muted) setMuted(true);
}

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_WIDTH * dpr;
  canvas.height = VIEW_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}

function onStateChange() {
  if (!shotName) saveWorld(world);
  if (statusEl) statusEl.textContent = world.message;
}

if (!shotName) {
  createInput(canvas, world, ui, onStateChange);
  window.addEventListener('resize', fitCanvas);
}
fitCanvas();
onStateChange();

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  if (ui.watering) {
    ui.watering.t -= dt;
    if (ui.watering.t <= 0) ui.watering = null;
  }
  for (const floater of world.floaters) floater.life -= dt * 0.7;
  world.floaters = world.floaters.filter((f) => f.life > 0);
  render(ctx, world, ui);
  if (!window.__mossbellReady) window.__mossbellReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the screenshot harness and for debugging from the console.
window.__mossbell = { world, ui };
