// NEON FRONTIER — everything on screen. Dark space, neon glow, one
// tidy HUD: top bar for resources, right panel for the log, bottom
// bar for the target and the controls. Planets read as places at a
// glance — each with its own silhouette, colour and surface marks.
import { FIELD, PALETTE, FONT, FONT_DISPLAY } from './config.js';
import { PHASE_TITLE, PHASE_OVER } from './game.js';
import { nearestSite, inDockRange } from './physics.js';
import { DOCK, SCAN } from './config.js';
import { lastEntries } from './log.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(13,18,38,0.88)';
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function drawBackground(ctx, world) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const n of world.map.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, `rgba(${n.color},0.55)`);
    g.addColorStop(1, `rgba(${n.color},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  for (const s of world.map.stars) {
    const tw = 0.55 + 0.45 * Math.sin(world.time * 1.7 + s.phase);
    ctx.globalAlpha = tw;
    ctx.fillStyle = s.tint;
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawRoute(ctx, world) {
  ctx.save();
  ctx.strokeStyle = 'rgba(57,230,255,0.35)';
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const pts = world.route;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  const target = world.map.sites.find((s) => s.id === world.targetId);
  if (target) ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.restore();
}

function drawPlanet(ctx, world, site) {
  const { x, y, r } = site;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, site.color);
  g.addColorStop(1, site.dark);
  ctx.save();
  ctx.shadowColor = site.color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Surface marks, one style per world.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  if (site.id === 'pyra') {
    ctx.beginPath(); ctx.moveTo(x - r * 0.6, y); ctx.lineTo(x, y + r * 0.3); ctx.lineTo(x + r * 0.5, y - r * 0.2); ctx.stroke();
  } else if (site.id === 'thalassa' || site.id === 'aurelia') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0.2, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.8, 2.8, 5.2); ctx.stroke();
  } else if (site.id === 'sable') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.5, world.time * 0.4, world.time * 0.4 + 4); ctx.stroke();
  } else if (site.id === 'verdant') {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(x - r * 0.5 + i * r * 0.25, y + (i % 2 ? 8 : -8), 3, 0, Math.PI * 2); ctx.fill(); }
  } else if (site.id === 'frost') {
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.7); ctx.lineTo(x + 6, y); ctx.lineTo(x - 4, y + r * 0.6); ctx.stroke();
  } else if (site.id === 'nullpoint') {
    ctx.strokeStyle = site.color;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(x, y, r + 8 + Math.sin(world.time * 3) * 3, world.time, world.time + Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  if (site.scanned) {
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.stroke();
  }
  // Label.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(site.name, x, y - r - 10);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT}`;
  ctx.fillText(site.kind, x, y + r + 16);
  if (site.visited) {
    ctx.fillStyle = PALETTE.green;
    ctx.font = `700 12px ${FONT}`;
    ctx.fillText('✓ VISITED', x, y + r + 30);
  } else if (site.scanned) {
    ctx.fillStyle = PALETTE.cyan;
    ctx.font = `700 11px ${FONT}`;
    ctx.fillText(`◉ ${site.resource.toUpperCase()}`, x, y + r + 30);
  }
  // Target marker.
  if (site.id === world.targetId && world.phase !== PHASE_OVER) {
    ctx.save();
    ctx.strokeStyle = PALETTE.magenta;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x, y - r - 22); ctx.lineTo(x + 14, y - r - 8); ctx.lineTo(x, y - r + 6); ctx.lineTo(x - 14, y - r - 8); ctx.closePath();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = PALETTE.magenta;
    ctx.font = `700 11px ${FONT}`;
    ctx.fillText('TARGET', x, y - r - 28);
  }
}

function drawHome(ctx, world) {
  const h = world.map.home;
  ctx.save();
  ctx.strokeStyle = PALETTE.cyan;
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.55, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(h.name, h.x, h.y - h.r - 10);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT}`;
  ctx.fillText(h.kind, h.x, h.y + h.r + 16);
}

function drawShip(ctx, world) {
  const ship = world.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // Trail.
  for (const p of ship.trail) {
    ctx.globalAlpha = Math.max(0, p.life * 1.4);
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath(); ctx.arc(p.x - ship.x, p.y - ship.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const len = 20 + ship.flame * 14;
    const fg = ctx.createLinearGradient(0, 12, 0, 12 + len);
    fg.addColorStop(0, '#ffd76a');
    fg.addColorStop(1, 'rgba(255,79,216,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(0, 12 + len); ctx.lineTo(6, 12); ctx.closePath(); ctx.fill();
  }
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#0b2a3a';
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(11, 12); ctx.lineTo(0, 6); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.cyan;
  ctx.beginPath(); ctx.arc(0, -4, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  panel(ctx, 8, 8, 1264, 48);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `800 20px ${FONT_DISPLAY}`;
  ctx.fillText('NEON FRONTIER', 20, 36);
  // Fuel bar.
  const fx = 330;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 11px ${FONT}`;
  ctx.fillText('FUEL', fx, 26);
  ctx.fillStyle = '#1a2340';
  ctx.fillRect(fx, 30, 180, 12);
  ctx.fillStyle = world.res.fuel <= 25 ? PALETTE.danger : PALETTE.fuel;
  ctx.fillRect(fx, 30, 180 * (world.res.fuel / 100), 12);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText(`${Math.ceil(world.res.fuel)}%`, fx + 188, 41);
  const stats = [
    ['CREDITS', `${world.res.credits}`, PALETTE.amber],
    ['SAMPLES', `${world.res.samples}`, PALETTE.green],
    ['DISCOVERIES', `${world.res.discoveries}/7`, PALETTE.magenta],
    ['VISITED', `${world.visited}/7`, PALETTE.cyan],
    ['TIME', `${String(Math.floor(world.time / 60)).padStart(2, '0')}:${String(Math.floor(world.time % 60)).padStart(2, '0')}`, PALETTE.text],
  ];
  let sx = 560;
  for (const [label, value, color] of stats) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 10px ${FONT}`;
    ctx.fillText(label, sx, 26);
    ctx.fillStyle = color;
    ctx.font = `800 16px ${FONT}`;
    ctx.fillText(value, sx, 44);
    sx += label === 'DISCOVERIES' ? 110 : 95;
  }
}

function drawLogPanel(ctx, world) {
  panel(ctx, 972, 64, 300, 420);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `800 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('EXPEDITION LOG', 986, 86);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT}`;
  const entries = lastEntries(world.log, 5);
  let y = 108;
  ctx.save();
  for (const e of entries) {
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `700 11px ${FONT}`;
    ctx.fillText(e.t, 986, y);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `12px ${FONT}`;
    const lines = wrap(ctx, e.text, 236);
    let ly = y + 14;
    for (const line of lines) {
      ctx.fillText(line, 986, ly);
      ly += 15;
    }
    y = ly + 10;
    if (y > 460) break;
  }
  ctx.restore();
  // Target card under the log.
  const target = world.map.sites.find((s) => s.id === world.targetId);
  if (target) {
    panel(ctx, 972, 496, 300, 96);
    ctx.fillStyle = PALETTE.magenta;
    ctx.font = `800 12px ${FONT}`;
    ctx.fillText('NAV TARGET', 986, 518);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 16px ${FONT}`;
    ctx.fillText(`${target.name} — ${target.kind}`, 986, 540);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    const d = Math.hypot(world.ship.x - target.x, world.ship.y - target.y);
    ctx.fillText(`Distance ${Math.round(d)}u  •  fuel to fly ~${Math.max(2, Math.round(d / 60))}%`, 986, 560);
    ctx.fillText(target.scanned ? target.resource : 'Unscanned — hold SPACE near it', 986, 578);
  }
  // Bottom hints.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('WASD / arrows thrust   •   SPACE scan   •   E collect   •   TAB next target   •   Click a planet to target it   •   ENTER end expedition', 16, 700);
}

function drawScan(ctx, world) {
  const scan = world.scan;
  if (scan.target && scan.progress > 0) {
    panel(ctx, 440, 620, 400, 52);
    ctx.fillStyle = PALETTE.cyan;
    ctx.font = `800 12px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCANNING ${scan.target.name}…`, 456, 640);
    ctx.fillStyle = '#1a2340';
    ctx.fillRect(456, 646, 368, 10);
    ctx.fillStyle = PALETTE.cyan;
    ctx.fillRect(456, 646, 368 * scan.progress, 10);
  } else if (scan.result && scan.resultAge < 5) {
    panel(ctx, 380, 600, 520, 72);
    ctx.fillStyle = PALETTE.green;
    ctx.font = `800 13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`✓ DISCOVERY — ${scan.result.name}: ${scan.result.resource}`, 396, 624);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `12px ${FONT}`;
    const lines = wrap(ctx, scan.result.find, 488);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 396, 644 + i * 15));
  } else {
    const near = nearestSite(world.ship, world.map.sites, DOCK.extra);
    if (near && near.scanned && !near.visited) {
      ctx.fillStyle = PALETTE.green;
      ctx.font = `800 14px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`Press E — COLLECT ${near.name}  (+${near.credits} credits, +${near.samples} samples)`, 640, 648);
    } else if (near && !near.scanned) {
      ctx.fillStyle = PALETTE.cyan;
      ctx.font = `700 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`Hold SPACE to scan ${near.name}`, 640, 648);
    }
  }
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(5,6,15,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `800 54px ${FONT_DISPLAY}`;
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 24;
  ctx.fillText('NEON FRONTIER', 640, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Chart seven worlds. Spend every drop of fuel wisely.', 640, 288);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('Scan to reveal what each world hides. Collect it. Log it. Come home with a story.', 640, 316);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `800 18px ${FONT}`;
  ctx.fillText('▶  PRESS ENTER OR CLICK TO LAUNCH', 640, 380);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `13px ${FONT}`;
  ctx.fillText('WASD thrust  •  SPACE scan  •  E collect  •  TAB target  •  7 sites  •  100 fuel', 640, 412);
  ctx.textAlign = 'left';
}

function drawSummary(ctx, world) {
  ctx.fillStyle = 'rgba(5,6,15,0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 340, 130, 600, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = `800 32px ${FONT_DISPLAY}`;
  ctx.fillText('EXPEDITION COMPLETE', 640, 180);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `15px ${FONT}`;
  const lines = wrap(ctx, world.endReason, 520);
  lines.forEach((line, i) => ctx.fillText(line, 640, 210 + i * 20));
  const rows = [
    ['Planets visited', `${world.visited} / 7`],
    ['Resources gathered', `${world.res.credits} credits  •  ${world.res.samples} samples`],
    ['Discoveries logged', `${world.res.discoveries}  •  ${world.log.entries.length} log entries`],
    ['Expedition time', `${String(Math.floor(world.time / 60)).padStart(2, '0')}:${String(Math.floor(world.time % 60)).padStart(2, '0')}`],
    ['Fuel remaining', `${Math.ceil(world.res.fuel)}%`],
    ['Expedition score', `${world.best}`],
  ];
  let y = 270;
  ctx.textAlign = 'left';
  for (const [label, value] of rows) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(label, 380, y);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(value, 900, y);
    ctx.textAlign = 'left';
    y += 30;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT}`;
  const routeText = 'Route: HELIX GATE → ' + world.route.slice(1).map((p) => { const s = world.map.sites.find((q) => q.x === p.x && q.y === p.y); return s ? s.name : ''; }).filter(Boolean).join(' → ');
  wrap(ctx, routeText, 520).forEach((line, i) => ctx.fillText(line, 640, 462 + i * 18));
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `800 15px ${FONT}`;
  ctx.fillText('Press R to fly again', 640, 540);
  ctx.textAlign = 'left';
}

export function draw(ctx, world, screen) {
  ctx.save();
  drawBackground(ctx, world);
  drawRoute(ctx, world);
  drawHome(ctx, world);
  for (const site of world.map.sites) drawPlanet(ctx, world, site);
  drawShip(ctx, world);
  drawHud(ctx, world);
  drawLogPanel(ctx, world);
  if (screen !== SCREEN_OVER) drawScan(ctx, world);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (screen === SCREEN_OVER) drawSummary(ctx, world);
  ctx.restore();
}
