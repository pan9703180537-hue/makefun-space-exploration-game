// A tiny seeded random generator (mulberry32). Every run of Starward
// Survey with the same seed charts the same starfield and the same
// survey surprises, so a route a player learns stays learnable.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [min, max] drawn from the seeded generator. */
export function randomInt(nextRandom, min, max) {
  return min + Math.floor(nextRandom() * (max - min + 1));
}

/** One entry of a non-empty list, drawn from the seeded generator. */
export function pickOne(nextRandom, list) {
  return list[Math.floor(nextRandom() * list.length)];
}
