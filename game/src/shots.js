// NEON FRONTIER — screenshot scenes behind ?shot=start|play|discovery|end.
// Each one plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (thrust toward the
// current target, scan when in range, collect when scanned), so the
// frame is what a short game really looks like and the same seed
// always gives the same frame.
import { STEP } from './config.js';
import { PHASE_OVER } from './game.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// Steer toward a point: thrust direction, normalised.
function steer(world, tx, ty) {
  const dx = tx - world.ship.x;
  const dy = ty - world.ship.y;
  const len = Math.hypot(dx, dy);
  if (len < 6) return { x: 0, y: 0 };
  return { x: dx / len, y: dy / len };
}

// Hold still: brake against the current velocity, so the ship settles
// beside the planet it is scanning instead of flying straight past it.
function brake(world) {
  const speed = Math.hypot(world.ship.vx, world.ship.vy);
  if (speed <= 40) return { x: 0, y: 0 };
  return { x: -world.ship.vx / speed, y: -world.ship.vy / speed };
}

export function stageShot(name, world, tryCollect) {
  const { stepWorld, startPlay } = world.__fns;
  world.__reset();
  if (name !== 'play' && name !== 'discovery' && name !== 'end') {
    for (let i = 0; i < 5 / STEP; i += 1) stepWorld(world, { x: 0, y: 0 }, false);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  startPlay(world);
  if (name === 'play') {
    // Fly toward PYRA, scan in progress, fuel visibly lower.
    for (let i = 0; i < 15 / STEP; i += 1) {
      const target = world.map.sites.find((s) => s.id === world.targetId);
      const d = Math.hypot(world.ship.x - target.x, world.ship.y - target.y) - target.r;
      const scanning = d <= 175 && !target.scanned;
      let thrust = scanning ? brake(world) : steer(world, target.x, target.y);
      if (!scanning && d < 90) thrust = brake(world);
      stepWorld(world, thrust, scanning);
      if (target.scanned && !target.visited && d <= target.r + 30) tryCollect(world);
      if (world.phase === PHASE_OVER) break;
    }
    return { screen: SCREEN_PLAY, best: world.best };
  }
  if (name === 'discovery') {
    // Reach PYRA, finish its scan, collect it — freeze on the result.
    for (let i = 0; i < 40 / STEP; i += 1) {
      const target = world.map.sites.find((s) => s.id === world.targetId);
      const d = Math.hypot(world.ship.x - target.x, world.ship.y - target.y) - target.r;
      const scanning = d <= 175 && !target.scanned;
      let thrust = scanning ? brake(world) : steer(world, target.x, target.y);
      if (!scanning && d < 70) thrust = brake(world);
      stepWorld(world, thrust, scanning);
      if (target.scanned && !target.visited && d <= target.r + 30) tryCollect(world);
      if (world.scan.result && world.scan.resultAge < 0.5) break;
      if (world.phase === PHASE_OVER) break;
    }
    // If the scan already aged out, re-show it by keeping resultAge small.
    if (world.scan.result) world.scan.resultAge = 0.2;
    return { screen: SCREEN_PLAY, best: world.best };
  }
  // end: visit every site, then the summary.
  for (let i = 0; i < 600 / STEP; i += 1) {
    const target = world.map.sites.find((s) => s.id === world.targetId);
    if (!target) break;
    const d = Math.hypot(world.ship.x - target.x, world.ship.y - target.y) - target.r;
    const scanning = d <= 175 && !target.scanned;
    let thrust = scanning ? brake(world) : steer(world, target.x, target.y);
    if (!scanning && d < 60) thrust = brake(world);
    stepWorld(world, thrust, scanning);
    if (target.scanned && !target.visited && d <= target.r + 30) tryCollect(world);
    if (world.phase === PHASE_OVER) break;
  }
  return { screen: world.phase === PHASE_OVER ? SCREEN_OVER : SCREEN_PLAY, best: world.best };
}
