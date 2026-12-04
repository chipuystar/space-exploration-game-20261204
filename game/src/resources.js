// NEON FRONTIER — fuel, credits and samples. Fuel is the decision:
// every thrust and every scan spends it, and the route home is never
// free. Credits and samples are what a discovery is worth.
export function makeResources() {
  return { fuel: 100, credits: 0, samples: 0, discoveries: 0 };
}

export function spendFuel(res, amount) {
  res.fuel = Math.max(0, res.fuel - amount);
}

export function collectSite(res, site) {
  res.credits += site.credits;
  res.samples += site.samples;
  res.discoveries += 1;
}

export function fuelLow(res) {
  return res.fuel <= 25;
}

export function fuelEmpty(res) {
  return res.fuel <= 0;
}
