import * as lines from 'arm/hub/lines';
import type { Hub, Riding } from 'arm/hub/state';

/** Puts cases on a line, as after the floor is built again with cases still riding. */
const create = (hub: Hub) => {
  return {
    ride: (line: string, riding: Riding[]) => {
      return lines.ride(hub, line, riding);
    },
  };
};

export { create };
