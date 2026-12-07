// Starward Survey — the renderer. Everything the player sees is drawn
// here on one canvas: the star chart with its nebulas, Meridian Station,
// the nine worlds (dark, scanned or explored), the Kestrel under thrust,
// the resource HUD, the discovery log, and the title / won / lost veils.

import { FIELD, FONT, PALETTE, SHIP } from './config.js';
import { SCREEN_LOST, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

export { SCREEN_LOST, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx, world) {
  ctx.fillStyle = PALETTE.spaceDeep;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const nebula = (x, y, r, colour) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  nebula(300, 200, 330, PALETTE.nebulaA);
  nebula(880, 420, 380, PALETTE.nebulaB);
  nebula(1080, 120, 260, PALETTE.nebulaC);
  nebula(520, 620, 300, PALETTE.nebulaB);
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  for (let x = 80; x < FIELD.width; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.height); ctx.stroke(); }
  for (let y = 80; y < FIELD.height; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke(); }
  for (const star of world.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(world.time * 1.7 + star.tw);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#dfeaff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStation(ctx, world) {
  const s = world.station;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(world.time * 0.12);
  ctx.strokeStyle = PALETTE.station;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, s.radius, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, s.radius * 0.45, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeRect(s.radius - 3, -5, 16, 10);
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.station;
  ctx.font = `600 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('MERIDIAN STATION', s.x, s.y + s.radius + 20);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT}`;
  ctx.fillText('F: dock · refuel · repair · home', s.x, s.y + s.radius + 36);
}

function drawPlanet(ctx, world, planet) {
  const { x, y, radius } = planet;
  ctx.save();
  if (planet.ring) {
    ctx.strokeStyle = 'rgba(230, 220, 255, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.55, radius * 0.5, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  const g = ctx.createRadialGradient(x - radius * 0.4, y - radius * 0.4, radius * 0.2, x, y, radius);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, planet.colour);
  g.addColorStop(1, '#101426');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#0b1020';
  ctx.beginPath(); ctx.arc(x - radius * 0.35, y + radius * 0.2, radius * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + radius * 0.3, y - radius * 0.1, radius * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  if (planet.explored) {
    ctx.strokeStyle = PALETTE.good;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, radius + 7, 0, Math.PI * 2); ctx.stroke();
  } else if (planet.scanned) {
    ctx.strokeStyle = PALETTE.warn;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(x, y, radius + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = planet.explored ? PALETTE.good : PALETTE.text;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(planet.name.toUpperCase(), x, y - radius - 14);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT}`;
  const state = planet.explored ? 'explored ✓' : planet.scanned ? `${planet.kindLabel} — press E` : 'unsurveyed';
  ctx.fillText(state, x, y + radius + 18);
}

function drawRouteAndShip(ctx, world) {
  const ship = world.ship;
  if (ship.target) {
    ctx.strokeStyle = PALETTE.route;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(ship.x, ship.y); ctx.lineTo(ship.target.x, ship.target.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = PALETTE.route;
    ctx.beginPath(); ctx.arc(ship.target.x, ship.target.y, 9, 0, Math.PI * 2); ctx.stroke();
  }
  if (ship.scanPulse > 0) {
    ctx.strokeStyle = PALETTE.scanRing;
    ctx.lineWidth = 3;
    ctx.globalAlpha = ship.scanPulse;
    ctx.beginPath(); ctx.arc(ship.x, ship.y, (1 - ship.scanPulse) * SHIP.scanRange + 18, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(-26 - Math.random() * 8, 0);
    ctx.lineTo(-14, 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = PALETTE.shipWing;
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-16, -13); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-16, 13); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.shipBody;
  ctx.beginPath();
  ctx.moveTo(18, 0); ctx.lineTo(-10, -8); ctx.lineTo(-13, 0); ctx.lineTo(-10, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.shipCockpit;
  ctx.beginPath(); ctx.arc(5, 0, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('KESTREL', ship.x, ship.y - 24);
}

function bar(ctx, x, y, w, frac, colour) {
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, 8, 4); ctx.fill();
  ctx.fillStyle = colour;
  if (frac > 0) { roundRect(ctx, x, y, Math.max(6, w * Math.min(1, frac)), 8, 4); ctx.fill(); }
}

function drawHud(ctx, world) {
  const r = world.resources;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 14, 552, 596, 154, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 1; roundRect(ctx, 14, 552, 596, 154, 12); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText('STARWARD SURVEY — SV KESTREL', 30, 580);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.warn;
  ctx.fillText(`FUEL ${Math.round(r.fuel)}`, 30, 606);
  bar(ctx, 118, 598, 130, r.fuel / 100, PALETTE.warn);
  ctx.fillStyle = r.hull > 30 ? PALETTE.good : PALETTE.bad;
  ctx.fillText(`HULL ${Math.round(r.hull)}`, 268, 606);
  bar(ctx, 356, 598, 130, r.hull / 100, r.hull > 30 ? PALETTE.good : PALETTE.bad);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 14px ${FONT}`;
  ctx.fillText(`◆ Crystals ${r.crystals}    ▦ Data ${r.data}    ✦ Samples ${r.samples}`, 30, 636);
  ctx.fillText(`Worlds ${world.discovered}/${world.planets.length}    Score ${world.score}`, 30, 662);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  const near = world.planetNear(SHIP.scanRange);
  const hint = world.distanceToStation() <= 64
    ? 'At Meridian Station — press F to dock.'
    : near && !near.scanned ? `In scan range of ${near.name} — press SPACE to scan.`
      : near && near.scanned && !near.explored ? `${near.name} charted — press E to explore.`
        : 'WASD / arrows fly · click a world for a course · SPACE scan · E explore · F dock';
  ctx.fillText(hint, 30, 688);
}

function wrapLog(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') { lines.push(line); line = word; }
    else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 3);
}

function drawLog(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 626, 552, 640, 154, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; roundRect(ctx, 626, 552, 640, 154, 12); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.station;
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText('DISCOVERY LOG', 642, 576);
  ctx.font = `12px ${FONT}`;
  let y = 596;
  for (const entry of world.log.slice(0, 4)) {
    ctx.fillStyle = PALETTE.logText;
    for (const line of wrapLog(ctx, entry.text, 600)) {
      if (y > 696) break;
      ctx.fillText(line, 642, y);
      y += 15;
    }
    y += 4;
    if (y > 696) break;
  }
}

function veil(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(4, 7, 16, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText(title, FIELD.width / 2, 268);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${FONT}`;
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 318 + i * 27));
}

export function drawGame(ctx, world, screen) {
  drawBackdrop(ctx, world);
  drawStation(ctx, world);
  for (const planet of world.planets) drawPlanet(ctx, world, planet);
  drawRouteAndShip(ctx, world);
  drawHud(ctx, world);
  drawLog(ctx, world);
  if (screen === SCREEN_TITLE) {
    veil(ctx, 'STARWARD SURVEY', [
      'Chart all nine worlds of the Vesper Reach — then bring the Kestrel home.',
      'Fuel is your clock: scan before you land, and dock at Meridian to refuel.',
      'Click a world to lay in a course · WASD or arrows to fly · SPACE scan · E explore · F dock',
      'Press ENTER to launch',
    ], PALETTE.warn);
  } else if (screen === SCREEN_WON) {
    veil(ctx, 'THE REACH IS CHARTED', [
      `Final score ${world.score} — crystals ${world.resources.crystals}, data ${world.resources.data}, samples ${world.resources.samples}.`,
      'Every world surveyed, and the Kestrel home whole.',
      'Press ENTER to fly a new survey (new seed)',
    ], PALETTE.good);
  } else if (screen === SCREEN_LOST) {
    veil(ctx, 'THE KESTREL IS SILENT', [
      `Worlds surveyed: ${world.discovered} of ${world.planets.length} · Score ${world.score}`,
      'Meridian keeps the log. The Reach waits for the next ship.',
      'Press ENTER to try again',
    ], PALETTE.bad);
  }
}
