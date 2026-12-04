// NEON FRONTIER — small geometry helpers: distances, angles and
// whether the ship is close enough to a site to scan or dock.
export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

export function inScanRange(ship, site, range) {
  return dist(ship.x, ship.y, site.x, site.y) <= site.r + range;
}

export function inDockRange(ship, site, extra) {
  return dist(ship.x, ship.y, site.x, site.y) <= site.r + extra;
}

// Nearest site the ship could scan, or null.
export function nearestSite(ship, sites, range) {
  let best = null;
  let bestD = Infinity;
  for (const site of sites) {
    const d = dist(ship.x, ship.y, site.x, site.y) - site.r;
    if (d <= range && d < bestD) {
      bestD = d;
      best = site;
    }
  }
  return best;
}
