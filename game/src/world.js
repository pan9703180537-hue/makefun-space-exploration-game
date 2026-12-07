// Starward Survey — the world: the Kestrel survey ship, Meridian Station,
// nine unsurveyed worlds, and every rule that moves, scans, explores,
// scores and ends a run. Rendering and input live in their own files;
// this file only changes state, in fixed steps, from a seeded chart.

import {
  EXPLORE_COST_FUEL,
  FIELD,
  PLANET_KINDS,
  SCAN_COST_FUEL,
  SCORE,
  SHIP,
  START_RESOURCES,
} from './config.js';
import { createRandom, pickOne } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_DISCOVERED = 1;
export const EVENT_WON = 2;
export const EVENT_LOST = 4;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

/** The nine worlds of the Vesper Reach: name, chart position, look, story. */
const WORLD_DEFS = [
  { name: 'Vesper', kind: 'ember', x: 300, y: 150, radius: 30, colour: '#ff8c5a', ring: false,
    find: 'Basalt plains under a slow rain of sparks. The crew bottles a geyser of molten glass.' },
  { name: 'Threnos', kind: 'ruins', x: 585, y: 105, radius: 27, colour: '#c9a86a', ring: false,
    find: 'A broken ring-city circles the equator. Its beacon still repeats one word: remember.' },
  { name: 'Ondine', kind: 'ocean', x: 905, y: 140, radius: 33, colour: '#4db8ff', ring: false,
    find: 'One warm ocean, no shores at all. Something enormous turns over beneath the survey boat.' },
  { name: 'Khalifa Verde', kind: 'garden', x: 180, y: 360, radius: 29, colour: '#7be495', ring: false,
    find: 'Forests of glass reeds ring when the wind passes. Three new species in the first hour.' },
  { name: 'Sable Reach', kind: 'crystal', x: 480, y: 330, radius: 26, colour: '#d9a7ff', ring: true,
    find: 'Crystal dunes sing at dawn in a chord no instrument aboard can reproduce.' },
  { name: 'Ymir', kind: 'frozen', x: 760, y: 330, radius: 31, colour: '#bfe9ff', ring: false,
    find: 'Beneath two kilometres of ice, a black lake that has never seen a sky.' },
  { name: 'Tempest', kind: 'storm', x: 1065, y: 360, radius: 28, colour: '#ffb35c', ring: true,
    find: 'A storm older than the colony fleet. Its eye holds a calm, green, impossible garden.' },
  { name: 'Havenfall', kind: 'haven', x: 1010, y: 495, radius: 30, colour: '#8ef0c8', ring: false,
    find: 'Breathable air, sweet water, and footprints that stop in the middle of an empty field.' },
  { name: 'Cinder', kind: 'ember', x: 350, y: 490, radius: 25, colour: '#ff6b6b', ring: false,
    find: 'A young world still cooling. The landing party names a volcano after the cook.' },
];

const SURPRISES = [
  { text: 'A fuel cache from a lost probe drifts nearby: +14 fuel.', fuel: 14, hull: 0 },
  { text: 'Micrometeorites rake the bow before the shields answer: -9 hull.', fuel: 0, hull: -9 },
  { text: 'The survey team rides out a magnetic squall, shaken but whole.', fuel: 0, hull: 0 },
  { text: 'An old chart buoy still works: its star notes are worth extra data.', fuel: 0, hull: 0, data: 3 },
  { text: 'Solar wind fills the collectors on the way down: +8 fuel.', fuel: 8, hull: 0 },
];

export class SurveyWorld {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    const random = createRandom(this.seed * 7919 + 17);
    this.random = random;
    this.stars = [];
    for (let i = 0; i < 210; i += 1) {
      this.stars.push({
        x: random() * FIELD.width,
        y: random() * FIELD.height,
        r: 0.6 + random() * 1.7,
        tw: random() * Math.PI * 2,
      });
    }
    this.station = { name: 'Meridian Station', x: 92, y: 92, radius: 24 };
    this.planets = WORLD_DEFS.map((def) => ({
      ...def,
      kindLabel: PLANET_KINDS[def.kind].label,
      scanned: false,
      explored: false,
      surprise: null,
    }));
    this.ship = {
      x: this.station.x + 58,
      y: this.station.y + 46,
      vx: 0,
      vy: 0,
      angle: -0.6,
      thrusting: false,
      target: null,
      scanPulse: 0,
    };
    this.resources = { ...START_RESOURCES };
    this.log = [];
    this.time = 0;
    this.discovered = 0;
    this.score = 0;
    this.over = false;
    this.won = false;
    this.addLog('Meridian Station: chart the Vesper Reach, Kestrel. All nine worlds, then come home.');
    this.addLog('Click a world to lay in a course, or fly with WASD / arrow keys.');
  }

  addLog(text) {
    this.log.unshift({ at: this.time, text });
    if (this.log.length > 9) this.log.length = 9;
  }

  planetNear(range) {
    let best = null;
    let bestDist = Infinity;
    for (const planet of this.planets) {
      const d = Math.hypot(planet.x - this.ship.x, planet.y - this.ship.y) - planet.radius;
      if (d < range && d < bestDist) { best = planet; bestDist = d; }
    }
    return best;
  }

  distanceToStation() {
    return Math.hypot(this.station.x - this.ship.x, this.station.y - this.ship.y) - this.station.radius;
  }

  setCourseTo(x, y) {
    this.ship.target = { x, y };
    const planet = this.planets.find((p) => Math.hypot(p.x - x, p.y - y) <= p.radius + 6);
    if (planet) this.addLog(`Course laid in for ${planet.name} (${planet.kindLabel.toLowerCase()}).`);
  }

  scanNearest() {
    const planet = this.planetNear(SHIP.scanRange);
    if (!planet) { this.addLog('Scanner sweep: nothing in range. Fly closer to a world.'); return EVENT_NONE; }
    if (planet.scanned) { this.addLog(`${planet.name} is already charted. Press E to explore its surface.`); return EVENT_NONE; }
    if (this.resources.fuel < SCAN_COST_FUEL) { this.addLog('Not enough fuel to power the deep scanner.'); return EVENT_NONE; }
    this.resources.fuel -= SCAN_COST_FUEL;
    planet.scanned = true;
    this.ship.scanPulse = 1;
    this.resources.data += 1;
    this.addLog(`Scan complete: ${planet.name}, ${planet.kindLabel.toLowerCase()}. Surface window is open — press E.`);
    return EVENT_NONE;
  }

  exploreNearest() {
    const planet = this.planetNear(SHIP.exploreRange);
    if (!planet) { this.addLog('No world within landing range.'); return EVENT_NONE; }
    if (!planet.scanned) { this.addLog(`${planet.name} is uncharted — scan it first (Space).`); return EVENT_NONE; }
    if (planet.explored) { this.addLog(`${planet.name} has given up its secrets already.`); return EVENT_NONE; }
    if (this.resources.fuel < EXPLORE_COST_FUEL) { this.addLog('Not enough fuel for a landing.'); return EVENT_NONE; }
    this.resources.fuel -= EXPLORE_COST_FUEL;
    planet.explored = true;
    this.discovered += 1;
    const reward = PLANET_KINDS[planet.kind];
    this.resources.crystals += reward.crystals;
    this.resources.data += reward.data;
    this.resources.samples += reward.samples;
    this.score += SCORE.perDiscovery;
    this.addLog(`DISCOVERY ${this.discovered}/9 — ${planet.name}: ${planet.find}`);
    const surprise = pickOne(this.random, SURPRISES);
    planet.surprise = surprise.text;
    this.resources.fuel = Math.max(0, Math.min(120, this.resources.fuel + (surprise.fuel || 0)));
    this.resources.hull = Math.max(0, this.resources.hull + (surprise.hull || 0));
    this.resources.data += surprise.data || 0;
    this.addLog(surprise.text);
    if (this.resources.hull <= 0) return this.lose('The Kestrel breaks up over ' + planet.name + '. The Reach keeps its last secret.');
    return EVENT_DISCOVERED;
  }

  dockAtStation() {
    if (this.distanceToStation() > SHIP.dockRange) return EVENT_NONE;
    const refuel = Math.min(30, 100 - this.resources.fuel);
    if (this.discovered >= this.planets.length) {
      this.won = true;
      this.over = true;
      this.score += SCORE.winBonus
        + Math.round(this.resources.fuel) * SCORE.fuelBonusPerUnit
        + Math.round(this.resources.hull) * SCORE.hullBonusPerUnit
        + this.resources.crystals * SCORE.perCrystal
        + this.resources.data * SCORE.perData
        + this.resources.samples * SCORE.perSample;
      this.addLog('Home again. The Vesper Reach is charted, every world of it, and the Kestrel is whole.');
      return EVENT_WON;
    }
    if (refuel > 0) {
      this.resources.fuel += refuel;
      this.resources.hull = Math.min(100, this.resources.hull + 12);
      this.addLog(`Docked at Meridian: +${refuel} fuel, hull patched. ${this.planets.length - this.discovered} worlds still dark.`);
    }
    return EVENT_NONE;
  }

  lose(reason) {
    this.over = true;
    this.won = false;
    this.addLog(reason);
    return EVENT_LOST;
  }

  /**
   * Advance one fixed step. `drive` is {x, y} thrust in [-1, 1] from the
   * keys; a click-set course steers the ship when no key is held.
   */
  step(dt, drive) {
    if (this.over) return EVENT_NONE;
    this.time += dt;
    const ship = this.ship;
    let ax = drive.x;
    let ay = drive.y;
    if (ax === 0 && ay === 0 && ship.target) {
      const dx = ship.target.x - ship.x;
      const dy = ship.target.y - ship.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 30) ship.target = null;
      else { ax = dx / dist; ay = dy / dist; }
    }
    ship.thrusting = (ax !== 0 || ay !== 0) && this.resources.fuel > 0;
    if (ship.thrusting) {
      const len = Math.hypot(ax, ay) || 1;
      ship.vx += (ax / len) * SHIP.thrust * dt;
      ship.vy += (ay / len) * SHIP.thrust * dt;
      this.resources.fuel = Math.max(0, this.resources.fuel - SHIP.fuelPerThrustSecond * dt);
      ship.angle = Math.atan2(ship.vy, ship.vx);
    }
    const damp = Math.max(0, 1 - SHIP.damping * dt);
    ship.vx *= damp;
    ship.vy *= damp;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > SHIP.maxSpeed) {
      ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
      ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
    }
    ship.x = Math.min(FIELD.width - 16, Math.max(16, ship.x + ship.vx * dt));
    ship.y = Math.min(FIELD.height - 16, Math.max(16, ship.y + ship.vy * dt));
    if (ship.scanPulse > 0) ship.scanPulse = Math.max(0, ship.scanPulse - dt * 1.4);
    if (this.resources.fuel <= 0 && speed < 4 && !ship.target) {
      return this.lose('Out of fuel, drifting. Meridian marks the Kestrel silent, the Reach only partly known.');
    }
    return EVENT_NONE;
  }
}
