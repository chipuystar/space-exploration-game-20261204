// NEON FRONTIER — the scanner. Hold scan near a site and the beam
// answers: progress climbs, then the site reveals its resource and its
// discovery text, and the log gains a line. Leave range and it fades.
import { SCAN } from './config.js';
import { addLog } from './log.js';

export function makeScan() {
  return { target: null, progress: 0, result: null, resultAge: 0 };
}

export function stepScan(scan, ship, sites, log, time, dt, scanning, res) {
  scan.resultAge += dt;
  if (!scanning) {
    scan.progress = Math.max(0, scan.progress - dt * 1.5);
    if (scan.progress === 0) scan.target = null;
    return;
  }
  // Find the nearest unscanned site in range.
  let target = scan.target;
  if (!target || target.scanned) {
    target = null;
    let bestD = Infinity;
    for (const site of sites) {
      if (site.scanned) continue;
      const d = Math.hypot(ship.x - site.x, ship.y - site.y) - site.r;
      if (d <= SCAN.range && d < bestD) {
        bestD = d;
        target = site;
      }
    }
    scan.target = target;
  }
  if (!target) {
    scan.progress = 0;
    return;
  }
  const d = Math.hypot(ship.x - target.x, ship.y - target.y) - target.r;
  if (d > SCAN.range) {
    scan.progress = Math.max(0, scan.progress - dt * 1.5);
    return;
  }
  scan.progress += dt / SCAN.seconds;
  if (scan.progress >= 1) {
    target.scanned = true;
    scan.progress = 0;
    scan.target = null;
    scan.result = target;
    scan.resultAge = 0;
    res.fuel = Math.max(0, res.fuel - SCAN.fuelCost);
    addLog(log, time, `SCAN ${target.name} — ${target.resource} found. ${target.find}`);
  }
}
