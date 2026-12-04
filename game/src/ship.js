// NEON FRONTIER — the ship. Thrust and drift you can see: acceleration
// in the direction you push, a speed cap, gentle drag, and a flame and
// trail that only appear while thrusting.
import { SHIP } from './config.js';

export function makeShip(x, y) {
  return { x, y, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false, thrustX: 0, thrustY: 0, flame: 0, trail: [] };
}

// input: {x, y} thrust direction, already normalised (0,0 = no thrust).
export function stepShip(ship, input, dt, rng) {
  ship.thrusting = input.x !== 0 || input.y !== 0;
  ship.thrustX = input.x;
  ship.thrustY = input.y;
  if (ship.thrusting) {
    ship.vx += input.x * SHIP.accel * dt;
    ship.vy += input.y * SHIP.accel * dt;
    ship.angle = Math.atan2(input.y, input.x);
    ship.flame = Math.min(1, ship.flame + dt * 8);
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 6);
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  const drag = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Keep the ship on the map.
  ship.x = Math.min(1240, Math.max(40, ship.x));
  ship.y = Math.min(680, Math.max(40, ship.y));
  // Trail: deterministic, fed by the world's rng, not Math.random.
  if (ship.thrusting && ship.trail.length < 26) {
    ship.trail.push({ x: ship.x - Math.cos(ship.angle) * 16, y: ship.y - Math.sin(ship.angle) * 16, life: 0.5, size: 2 + rng() * 2 });
  }
  for (let i = ship.trail.length - 1; i >= 0; i -= 1) {
    ship.trail[i].life -= dt;
    if (ship.trail[i].life <= 0) ship.trail.splice(i, 1);
  }
  return speed;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
