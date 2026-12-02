import type { Hex } from 'arm/grid/hex';
import { reaches } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

/** The lines past `hex` whose belts run. */
const moving = (hub: Hub, hex: Hex) => {
  return hub.floor
    .filter((found) => {
      return reaches(found, hex) && hub.running.get(found.id);
    })
    .map(({ id }) => {
      return id;
    });
};

export { moving };
