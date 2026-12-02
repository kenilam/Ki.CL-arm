import { type Hex, INRADIUS } from 'arm/grid/hex';

import { beside } from './beside';
import { REACHABLE, SPREAD } from './constants';
import type { Line } from './types';

/**
 * Whether an arm in `cell` can work a line: near enough to reach it, and
 * beside it, from its start to within a cell of its end, where the belt
 * runs on to meet the furthest arm.
 */
const reaches = (found: Line, cell: Hex) => {
  const { along, lateral } = beside(found, cell);

  // A hair of tolerance: cells are laid out in floating point.
  return (
    Math.abs(lateral) <= REACHABLE &&
    along - SPREAD >= found.start - 1e-6 &&
    along + SPREAD <= found.end + INRADIUS + 1e-6
  );
};

export { reaches };
