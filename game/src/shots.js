// Starward Survey — the staged scenes behind ?shot=start|play|scan|end.
// Each scene sets a real world state by playing the game's own rules
// (scan, explore, dock) from a fresh chart, so a screenshot is exactly
// what a player mid-survey sees, and the same seed stages the same frame.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';

function flyShipTo(world, x, y, angle) {
  world.ship.x = x;
  world.ship.y = y;
  world.ship.vx = 0;
  world.ship.vy = 0;
  world.ship.angle = angle;
  world.ship.target = null;
}

/** Survey the named worlds properly: fly there, scan, explore. */
function survey(world, names) {
  for (const name of names) {
    const planet = world.planets.find((p) => p.name === name);
    flyShipTo(world, planet.x - planet.radius - 34, planet.y + 10, 0.2);
    world.scanNearest();
    world.exploreNearest();
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    survey(world, ['Vesper', 'Threnos']);
    const target = world.planets.find((p) => p.name === 'Sable Reach');
    flyShipTo(world, target.x - 150, target.y + 62, 0.45);
    world.ship.target = { x: target.x, y: target.y };
    world.ship.thrusting = true;
    world.resources.fuel = 71;
    world.time = 96;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'scan') {
    survey(world, ['Vesper', 'Ondine']);
    const target = world.planets.find((p) => p.name === 'Ymir');
    flyShipTo(world, target.x - target.radius - 52, target.y + 16, 0.1);
    world.scanNearest();
    world.resources.fuel = 58;
    world.time = 151;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    survey(world, world.planets.map((p) => p.name));
    flyShipTo(world, world.station.x + 40, world.station.y + 30, -2.2);
    world.resources.fuel = 34;
    world.resources.hull = 82;
    world.dockAtStation();
    world.time = 402;
    return { screen: SCREEN_WON };
  }
  world.time = 4;
  return { screen: SCREEN_TITLE };
}
