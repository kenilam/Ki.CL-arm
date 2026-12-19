import { index } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub';

import type { Reason } from './types';

// Whether a redrawn or moved belt would run over a station other than its own arms on any but its first cell (D116, D125); what it would lay over, and the buffers it would move, are the laid-out check's (D162, D168).
const obstructed = ({
  laid,
  line,
  own,
}: {
  laid: { cells: Cell[] };
  line: Line;
  own: Cell[];
}): Reason | null => {
  const [, ...along] = line.cells.map(index);
  const standing = laid.cells
    .filter((one) => {
      return !own.includes(one);
    })
    .map(({ hex }) => {
      return index(hex);
    });

  return along.some((key) => {
    return standing.includes(key);
  })
    ? 'cell_taken'
    : null;
};

export { obstructed };
