/*
 * The floor as hexagons, one arm to a cell, indexed the way H3 does it: axial
 * coordinates, six neighbours each. Flat-topped, so a row of cells runs along z.
 */

/** A cell's axial coordinates. */
type Hex = { q: number; r: number };

/** Which of a cell's six sides, counted round from the one at 30° off +x. */
type Side = 0 | 1 | 2 | 3 | 4 | 5;

export type { Hex, Side };
