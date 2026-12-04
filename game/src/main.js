// NEON FRONTIER — boot and loop. Fixed-step simulation, a canvas
// scaled to the window, and the ?shot= scenes for screenshots.
import { FIELD, STEP, BEST_KEY } from './config.js';
import { makeWorld, resetWorld, stepWorld, startPlay, endExpedition, tryCollect, cycleTarget, clickTarget, PHASE_TITLE, PHASE_PLAY, PHASE_OVER } from './game.js';
import { draw, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { stageShot } from './shots.js';
import { makeInput, thrustFromKeys, isScanning, attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot') || '';

const world = makeWorld(seed);
world.__fns = { stepWorld, startPlay };
world.__reset = () => resetWorld(world);
try {
  world.best = Number(localStorage.getItem(BEST_KEY) || '0') || 0;
} catch { world.best = 0; }

let screen = SCREEN_TITLE;
let launched = false;

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

const input = makeInput();
attachInput(canvas, input, (x, y) => {
  if (!launched) { launch(); return; }
  if (world.phase === PHASE_PLAY) clickTarget(world, x, y);
}, () => tryCollect(world), () => cycleTarget(world), () => {
  if (world.phase === PHASE_PLAY && world.visited > 0) endExpedition(world, 'Expedition ended by the pilot.');
});

function launch() {
  if (launched) return;
  launched = true;
  startPlay(world);
  screen = SCREEN_PLAY;
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !launched) { launch(); return; }
  if ((e.key === 'r' || e.key === 'R') && world.phase === PHASE_OVER) {
    resetWorld(world);
    world.__fns = { stepWorld, startPlay };
    world.__reset = () => resetWorld(world);
    launched = true;
    startPlay(world);
    screen = SCREEN_PLAY;
  }
});

// Screenshot scenes: deterministic, no input needed.
if (shot) {
  const staged = stageShot(shot, world, tryCollect);
  screen = staged.screen;
  if (screen === SCREEN_PLAY) launched = true;
  drawShot();
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      if (world.phase === PHASE_PLAY) {
        stepWorld(world, thrustFromKeys(input.keys), isScanning(input.keys));
        if (world.phase === PHASE_OVER) screen = SCREEN_OVER;
      }
    }
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
    draw(ctx, world, screen);
    if (status) status.textContent = `NEON FRONTIER. Fuel ${Math.ceil(world.res.fuel)} percent. ${world.visited} of 7 sites visited. ${world.res.credits} credits.`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function drawShot() {
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  // Advance the clock a touch so stars twinkle and the title is settled.
  world.time = world.time || 0.1;
  draw(ctx, world, screen);
  window.__shotReady = true;
  // Keep the canvas painted: the screenshot tool captures the live canvas.
  if (screen === SCREEN_TITLE) {
    // Title shot: draw once more after fonts settle.
    setTimeout(() => { ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0); draw(ctx, world, screen); }, 50);
  }
}
