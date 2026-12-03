import { type Hex, INRADIUS } from 'arm/grid/hex';

import { beside } from './beside';
import type { Belt, Line } from './types';

/**
 * A line as the arm in `cell` sees it. `end` when this is the last arm
 * along it, where cases come off; `downstream` the cells of the arms after
 * it.
 */
const stretch = (
  found: Line,
  cell: Hex,
  { downstream, end }: { downstream: Hex[]; end: boolean }
): Belt => {
  const { along: offset, lateral } = beside(found, cell);

  return {
    id: found.id,
    heading: found.heading,
    // The cell is `lateral` to the right of the line, so the line is that far to the arm's left.
    lateral: -lateral,
    along: offset,
    zone: [
      Math.max(found.start, offset - INRADIUS) - offset,
      Math.min(found.end, offset + INRADIUS) - offset,
    ],
    drops: [0, -0.5, 0.5],
    pick: 0,
    height: found.height,
    width: found.width,
    speed: found.speed,
    end,
    downstream,
  };
};

export { stretch };
