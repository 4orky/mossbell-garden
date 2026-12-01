// Mossbell Garden — a tiny seeded RNG so scripted screenshot scenes and the
// weather roll are reproducible: the same seed always grows the same garden.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of `items` with the seeded random function `rnd`. */
export function pick(rnd, items) {
  return items[Math.floor(rnd() * items.length)];
}

/** An integer in [min, max] from the seeded random function `rnd`. */
export function intBetween(rnd, min, max) {
  return min + Math.floor(rnd() * (max - min + 1));
}
