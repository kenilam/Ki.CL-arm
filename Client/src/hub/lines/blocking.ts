import { covers, type Line as Geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

/** The obstacles standing on a line's belt. */
const blocking = (hub: Hub, found: Geometry) => {
  return hub.blocks.filter((box) => {
    return covers(found, box);
  });
};

export { blocking };
