import type { Line as Geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

import { worked } from './worked';

/** The arms that load a line: every one that works it short of its last cell. */
const loaders = (hub: Pick<Hub, 'cells'>, found: Geometry) => {
  return worked(hub, found).filter(({ along }) => {
    return along < found.span - 1e-6;
  });
};

export { loaders };
