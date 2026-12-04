// NEON FRONTIER — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const SHIP = {
  accel: 430,
  maxSpeed: 285,
  drag: 0.32,
  radius: 13,
  thrustFuelPerSec: 2.5,
  idleFuelPerSec: 0.1,
};

export const SCAN = { range: 175, seconds: 1.4, fuelCost: 2 };
export const DOCK = { extra: 30 };

export const PALETTE = {
  bg: '#05060f',
  nebulaA: '#1b0f3a',
  nebulaB: '#06283a',
  panel: '#0d1226',
  panelEdge: '#2b3a6b',
  text: '#eef2ff',
  muted: '#8b96c2',
  cyan: '#39e6ff',
  magenta: '#ff4fd8',
  amber: '#ffc247',
  green: '#4dff9d',
  red: '#ff5d5d',
  fuel: '#39e6ff',
  danger: '#ff5d5d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_DISPLAY = '"Arial Black", system-ui, sans-serif';
export const BEST_KEY = 'neon-frontier.best';
