import type { Hex, Side } from './types';

/**
 * A cell's inradius in metres: half the distance between two arms' bases.
 * Wide enough for two pallets and a buffer round one arm, close enough that
 * a belt from one arm's drop reaches the next arm's pick.
 */
const INRADIUS = 2;

/** From centre to corner. */
const RADIUS = INRADIUS / (Math.sqrt(3) / 2);

/** The axial step to each neighbour, by side. */
const STEPS: Hex[] = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

const SIDES: Side[] = [0, 1, 2, 3, 4, 5];

export { INRADIUS, RADIUS, SIDES, STEPS };
