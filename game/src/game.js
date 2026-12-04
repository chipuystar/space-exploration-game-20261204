// NEON FRONTIER — the world: one step ties ship, scan, resources and
// log together. Phases: title, play, over. A route ends cleanly when
// every site is visited, when the fuel runs out, or when the pilot
// ends the expedition — with a summary of what the run found.
import { STEP, SHIP, SCAN, DOCK } from './config.js';
import { buildMap } from './map.js';
import { makeShip, stepShip, shipSpeed } from './ship.js';
import { makeResources, spendFuel, collectSite, fuelEmpty } from './resources.js';
import { makeLog, addLog } from './log.js';
import { makeScan, stepScan } from './scan.js';
import { inDockRange, nearestSite } from './physics.js';
import { mulberry32 } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

export function makeWorld(seed) {
  const map = buildMap(seed);
  const world = {
    seed,
    rng: mulberry32(seed * 7919 + 13),
    map,
    ship: makeShip(map.home.x + 70, map.home.y),
    res: makeResources(),
    log: makeLog(),
    scan: makeScan(),
    time: 0,
    phase: PHASE_TITLE,
    targetId: 'pyra',
    visited: 0,
    route: [{ x: map.home.x + 70, y: map.home.y }],
    endReason: '',
    best: 0,
  };
  addLog(world.log, 0, 'Departed HELIX GATE. First destination: PYRA.');
  return world;
}

export function resetWorld(world) {
  const fresh = makeWorld(world.seed);
  Object.assign(world, fresh);
}

export function targetSite(world) {
  return world.map.sites.find((s) => s.id === world.targetId) ?? world.map.sites[0];
}

export function cycleTarget(world) {
  const sites = world.map.sites;
  const i = sites.findIndex((s) => s.id === world.targetId);
  world.targetId = sites[(i + 1) % sites.length].id;
}

export function clickTarget(world, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const site of world.map.sites) {
    const d = Math.hypot(x - site.x, y - site.y);
    if (d <= site.r + 24 && d < bestD) {
      bestD = d;
      best = site;
    }
  }
  if (best) world.targetId = best.id;
}

export function tryCollect(world) {
  if (world.phase !== PHASE_PLAY) return;
  const site = nearestSite(world.ship, world.map.sites, DOCK.extra);
  if (!site || !site.scanned || site.visited) return;
  site.visited = true;
  world.visited += 1;
  collectSite(world.res, site);
  world.route.push({ x: site.x, y: site.y });
  addLog(world.log, world.time, `COLLECTED ${site.name} — +${site.credits} credits, +${site.samples} samples of ${site.resource}.`);
  const next = world.map.sites.find((s) => !s.visited);
  if (next) world.targetId = next.id;
  if (world.visited >= world.map.sites.length) endExpedition(world, 'All seven sites charted. The frontier is mapped.');
}

export function endExpedition(world, reason) {
  if (world.phase === PHASE_OVER) return;
  world.phase = PHASE_OVER;
  world.endReason = reason;
  const score = world.res.credits + world.res.samples * 5 + world.visited * 10;
  world.best = Math.max(world.best, score);
  addLog(world.log, world.time, `Expedition over — ${reason}`);
}

export function startPlay(world) {
  world.phase = PHASE_PLAY;
}

// One fixed step. Returns true when the expedition just ended.
export function stepWorld(world, thrust, scanning, dt = STEP) {
  if (world.phase !== PHASE_PLAY) return false;
  world.time += dt;
  const thrusting = thrust.x !== 0 || thrust.y !== 0;
  if (thrusting) spendFuel(world.res, SHIP.thrustFuelPerSec * dt);
  else spendFuel(world.res, SHIP.idleFuelPerSec * dt);
  stepShip(world.ship, thrust, dt, world.rng);
  // HELIX GATE refuels the ship — the route home is always an option.
  const homeD = Math.hypot(world.ship.x - world.map.home.x, world.ship.y - world.map.home.y);
  if (homeD <= world.map.home.r + 30) world.res.fuel = Math.min(100, world.res.fuel + 25 * dt);
  stepScan(world.scan, world.ship, world.map.sites, world.log, world.time, dt, scanning, world.res);
  if (fuelEmpty(world.res)) {
    endExpedition(world, 'Fuel exhausted — the ship drifts home on reserve power.');
    return true;
  }
  return false;
}

export function shipSpeedNow(world) {
  return shipSpeed(world.ship);
}
export { SCAN };
