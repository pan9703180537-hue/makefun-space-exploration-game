// Starward Survey — boot and the game loop. A fixed-step simulation
// (60 steps a second, however fast the display runs) feeds the renderer;
// input callbacks call the world's own scan / explore / dock rules.

import { STEP } from './config.js';
import { SurveyInput } from './input.js';
import { drawGame, SCREEN_LOST, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';
import { EVENT_LOST, EVENT_WON, SurveyWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7') || 7;
const world = new SurveyWorld(seed);

let screen = SCREEN_TITLE;
if (params.has('shot')) {
  // Screenshot framing: the canvas fills the window exactly, no page chrome.
  document.getElementById('help').style.display = 'none';
  document.getElementById('stage').style.padding = '0';
  screen = stageShot(params.get('shot'), world).screen;
} else if (params.get('autostart') === '1') {
  screen = SCREEN_PLAY;
}

function syncScreen(event) {
  if (event === EVENT_WON) screen = SCREEN_WON;
  else if (event === EVENT_LOST) screen = SCREEN_LOST;
}

function startRun(newSeed) {
  world.seed = newSeed;
  world.reset();
  screen = SCREEN_PLAY;
}

const input = new SurveyInput(canvas, {
  onScan() { if (screen === SCREEN_PLAY) world.scanNearest(); },
  onExplore() { if (screen === SCREEN_PLAY) syncScreen(world.exploreNearest()); },
  onDock() { if (screen === SCREEN_PLAY) syncScreen(world.dockAtStation()); },
  onConfirm() {
    if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
    else if (screen === SCREEN_WON || screen === SCREEN_LOST) startRun(world.seed + 1);
  },
  onCourse(x, y) {
    if (screen !== SCREEN_PLAY) return;
    world.setCourseTo(x, y);
  },
});

let last = performance.now();
let accumulator = 0;

function frame(now) {
  accumulator += Math.min(0.25, (now - last) / 1000);
  last = now;
  while (accumulator >= STEP) {
    if (screen === SCREEN_PLAY) syncScreen(world.step(STEP, input.drive()));
    else world.time += STEP;
    accumulator -= STEP;
  }
  drawGame(ctx, world, screen);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
