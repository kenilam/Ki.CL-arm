import type { Side } from 'arm/grid/hex';

import { free } from './free';
import type { Layout } from './types';

/** Whether a slot is the cell's own to use: free, and not shared with a neighbour. */
const own = (found: Layout, side: Side) => {
  return free(found, side) && !found.shared.includes(side);
};

export { own };
