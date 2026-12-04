// NEON FRONTIER — the star map. Fixed planet positions (a map worth
// memorising) with a seeded starfield and nebulae around them, so the
// geography is identical on every run while the sky still feels alive.
import { mulberry32, range } from './random.js';

// Planets and sites worth reaching. Each one has its own silhouette,
// colour, resource and discovery text — the map rewards going further.
export const PLANETS = [
  { id: 'pyra', name: 'PYRA', x: 345, y: 168, r: 36, color: '#ff6a3d', dark: '#7a2410', kind: 'lava world', resource: 'Ferrite', credits: 12, samples: 3, find: 'Glass rivers of cooled lava — ferrite veins glow under the crust.' },
  { id: 'thalassa', name: 'THALASSA', x: 585, y: 128, r: 43, color: '#3da9ff', dark: '#0b3a6b', kind: 'ocean world', resource: 'Aqua crystals', credits: 14, samples: 3, find: 'A tide-locked ocean. Crystal reefs sing when the scanner pings them.' },
  { id: 'sable', name: 'SABLE', x: 825, y: 205, r: 34, color: '#b678ff', dark: '#3d1a6b', kind: 'storm world', resource: 'Ion spores', credits: 16, samples: 4, find: 'Violet storms carry ion spores — harvestable, if you ride the edge.' },
  { id: 'verdant', name: 'VERDANT', x: 855, y: 485, r: 40, color: '#4dff9d', dark: '#0d5c31', kind: 'jungle world', resource: 'Spore samples', credits: 14, samples: 4, find: 'A canopy that breathes. Spore clouds drift in perfect spirals.' },
  { id: 'aurelia', name: 'AURELIA', x: 600, y: 545, r: 38, color: '#ffc247', dark: '#7a4d08', kind: 'desert world', resource: 'Sun gold', credits: 15, samples: 3, find: 'Dune seas of sun-gold dust. An old beacon blinks under the sand.' },
  { id: 'frost', name: 'FROST', x: 330, y: 545, r: 32, color: '#aee9ff', dark: '#1d4d6b', kind: 'ice world', resource: 'Cryo cores', credits: 13, samples: 3, find: 'Ice caves hum at a single low note. Cryo cores grow like teeth.' },
  { id: 'nullpoint', name: 'NULLPOINT', x: 935, y: 360, r: 19, color: '#ff4fd8', dark: '#5c0a45', kind: 'anomaly', resource: 'Void shard', credits: 25, samples: 5, find: 'ANOMALY: a folded point of space. Something inside is counting.' },
];

export const HOME = { id: 'helix', name: 'HELIX GATE', x: 128, y: 358, r: 26, color: '#39e6ff', dark: '#0a4d5c', kind: 'home station' };

export function buildMap(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 150; i += 1) {
    stars.push({ x: range(rng, 0, 1280), y: range(rng, 0, 720), size: range(rng, 0.6, 2.2), phase: range(rng, 0, 6.28), tint: rng() < 0.12 ? '#ffc247' : rng() < 0.2 ? '#ff4fd8' : '#dfe8ff' });
  }
  const nebulae = [
    { x: 260, y: 120, r: 260, color: '27,15,58' },
    { x: 980, y: 600, r: 280, color: '6,40,58' },
    { x: 700, y: 360, r: 200, color: '20,10,40' },
  ];
  // Fresh per-run state for every site: scanned / visited start false.
  const sites = PLANETS.map((p) => ({ ...p, scanned: false, visited: false }));
  return { stars, nebulae, sites, home: { ...HOME } };
}

export function siteById(map, id) {
  return map.sites.find((s) => s.id === id) ?? null;
}
