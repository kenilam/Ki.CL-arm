import type { Line as Geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

import { worked } from './worked';

/** The arms at the end of a line, from its last cell on, on either side of it: they all take cases off it. */
const last = (hub: Pick<Hub, 'cells'>, found: Geometry) => {
  return worked(hub, found).filter(({ along }) => {
    return along >= found.span - 1e-6;
  });
};

export { last };
