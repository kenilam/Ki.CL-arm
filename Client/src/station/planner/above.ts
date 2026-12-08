import type { Layout } from 'arm/grid/layout';
import { CLEARANCE } from 'arm/station/motion';
import type { World } from 'arm/station/spec';

import { envelope } from './envelope';
import { highest } from './highest';

/** The height an empty pad clears everything in the cell at. */
const above = (layout: Layout, cell: World) => {
  return (
    Math.max(highest(cell, ''), envelope(layout)) +
    (cell.headroom ?? 0) +
    CLEARANCE
  );
};

export { above };
