import { INRADIUS } from 'arm/grid/hex';

import type { Vector } from './types';

/**
 * A cell's children: the seven finer hexes under an arm's hex, as H3 nests
 * them, with the arm on the middle one and a slot round it on each side.
 * A pallet or the buffer stands on a slot.
 */
const FINE = INRADIUS / Math.sqrt(7);

/** From the arm's base to the centre of a slot, in metres. */
const SLOT = 2 * FINE;

/** A standard 1200 × 1000 mm pallet: `size` is width, height, depth. */
const PALLET = { size: [1.2, 0.144, 1] as Vector };

/** How far to the right of the cells it runs past a belt line lies, in metres: within reach, clear of the base. */
const LATERAL = 1.4;

/** How far from a line an arm may stand and still work it, in metres. */
const REACHABLE = 2.15;

/** How far along a line an arm's drops and pick reach either side of the point nearest it, in metres. */
const SPREAD = 0.6;

/** How close two belts may come, in metres: their width and a case's room, so nothing on one meets the other. */
const APART = 1.2;

/** How far above a belt's surface a box still meets what rides it, in metres: the tallest case and some room. */
const CLEARANCE = 0.5;

export { APART, CLEARANCE, FINE, LATERAL, PALLET, REACHABLE, SLOT, SPREAD };
