// NEON FRONTIER — keyboard + mouse. WASD / arrows thrust, Space scans,
// E collects, Tab cycles the nav target, click a planet to target it,
// Enter ends the expedition once at least one site is visited.
export function makeInput() {
  return { keys: new Set(), mouse: { x: 0, y: 0, clicked: false }, thrust: { x: 0, y: 0 } };
}

export function thrustFromKeys(keys) {
  let x = 0;
  let y = 0;
  if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) x += 1;
  if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) y -= 1;
  if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) y += 1;
  if (x !== 0 && y !== 0) {
    const len = Math.hypot(x, y);
    x /= len;
    y /= len;
  }
  return { x, y };
}

export function isScanning(keys) {
  return keys.has(' ');
}

export function attachInput(canvas, input, onTargetClick, onCollect, onCycle, onEnd) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.key === 'Tab') {
      e.preventDefault();
      onCycle();
      return;
    }
    if ((e.key === 'e' || e.key === 'E') && !e.repeat) onCollect();
    if (e.key === 'Enter' && !e.repeat) onEnd();
    input.keys.add(e.key);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key));
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    input.mouse.x = x;
    input.mouse.y = y;
    input.mouse.clicked = true;
    onTargetClick(x, y);
  });
}
