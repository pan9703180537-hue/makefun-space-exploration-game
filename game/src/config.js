// Starward Survey — tuning, colours and the fixed logical playfield.
// The chart is a fixed 1280x720 logical space; the renderer scales it to
// the window, so no rule below depends on the player's screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const SHIP = {
  radius: 13,
  thrust: 260,
  maxSpeed: 235,
  damping: 0.42,
  fuelPerThrustSecond: 1.55,
  scanRange: 118,
  dockRange: 64,
  exploreRange: 58,
};

export const START_RESOURCES = {
  fuel: 100,
  hull: 100,
  crystals: 0,
  data: 0,
  samples: 0,
};

export const SCAN_COST_FUEL = 2;
export const EXPLORE_COST_FUEL = 3;

/** Returning to Meridian Station with every world surveyed wins the run. */
export const SCORE = {
  perDiscovery: 120,
  perCrystal: 6,
  perData: 14,
  perSample: 22,
  fuelBonusPerUnit: 2,
  hullBonusPerUnit: 1,
  winBonus: 400,
};

export const PALETTE = {
  space: '#070b18',
  spaceDeep: '#04060f',
  nebulaA: 'rgba(64, 52, 140, 0.20)',
  nebulaB: 'rgba(16, 92, 110, 0.18)',
  nebulaC: 'rgba(140, 52, 92, 0.13)',
  grid: 'rgba(110, 140, 220, 0.07)',
  shipBody: '#ffd166',
  shipWing: '#ef476f',
  shipCockpit: '#aef3ff',
  flame: '#ff9f43',
  station: '#7bf1a8',
  route: 'rgba(255, 209, 102, 0.75)',
  scanRing: 'rgba(126, 240, 255, 0.8)',
  panel: 'rgba(10, 16, 32, 0.88)',
  panelEdge: 'rgba(126, 200, 255, 0.35)',
  text: '#eef4ff',
  muted: '#93a5c4',
  good: '#7bf1a8',
  warn: '#ffd166',
  bad: '#ff6b81',
  logText: '#c9d8f5',
};

export const FONT = 'Arial, Helvetica, sans-serif';

/** Planet kinds, each with its own survey reward profile. */
export const PLANET_KINDS = {
  ember: { label: 'Ember world', crystals: 6, data: 1, samples: 1 },
  ocean: { label: 'Ocean world', crystals: 2, data: 2, samples: 3 },
  ruins: { label: 'Ruined world', crystals: 3, data: 6, samples: 1 },
  garden: { label: 'Garden world', crystals: 4, data: 2, samples: 4 },
  frozen: { label: 'Frozen world', crystals: 8, data: 2, samples: 1 },
  storm: { label: 'Storm world', crystals: 5, data: 4, samples: 0 },
  crystal: { label: 'Crystal world', crystals: 12, data: 1, samples: 1 },
  haven: { label: 'Haven world', crystals: 3, data: 3, samples: 3 },
};
