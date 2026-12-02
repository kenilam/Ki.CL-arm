import type { Hex } from 'arm/grid/hex';

import { beside } from './beside';
import { SPREAD } from './constants';
import { reaches } from './reaches';
import type { Line } from './types';

/** A line run on to the furthest of `cells` that works it, on either side, so its belt reaches every arm. */
const extended = (found: Line, cells: Hex[]): Line => {
  const along = cells
    .filter((cell) => {
      return reaches(found, cell);
    })
    .map((cell) => {
      return beside(found, cell).along;
    });

  return along.length
    ? { ...found, end: Math.max(found.end, Math.max(...along) + SPREAD) }
    : found;
};

export { extended };
