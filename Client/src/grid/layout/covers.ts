import type { Box } from 'arm/protocol';

import { above } from './above';
import { CLEARANCE } from './constants';
import type { Line } from './types';

/**
 * Whether a box stands on a line's belt: over its run, within its width,
 * and low enough to meet the cases riding it. The belt can't run with it
 * there.
 */
const covers = (found: Line, box: Box) => {
  return (
    box.min.y <= found.height + CLEARANCE &&
    box.max.y >= found.height - 0.1 &&
    above(found, box)
  );
};

export { covers };
