import { index } from 'arm/grid/hex';
import type { Line as Geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

import { last } from './last';

/** The pick zones at the end of a line, nearest first: each end arm's station and how far along the line it picks. */
const ending = (hub: Hub, found: Geometry) => {
  return last(hub, found).map(({ along, hex }) => {
    return {
      station: hub.stations.get(index(hex))!,
      at: along,
    };
  });
};

export { ending };
