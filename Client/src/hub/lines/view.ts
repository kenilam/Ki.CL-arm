import type { Hex } from 'arm/grid/hex';
import { beside, reaches } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

/** What rides a line as the arm in `hex` sees it: distances from that arm. */
const view = (hub: Hub, hex: Hex) => {
  return hub.floor
    .filter((found) => {
      return reaches(found, hex);
    })
    .flatMap((found) => {
      const { along } = beside(found, hex);

      return hub.riders.get(found.id)!.map(({ at, ...rider }) => {
        return { ...rider, distance: at - along };
      });
    });
};

export { view };
