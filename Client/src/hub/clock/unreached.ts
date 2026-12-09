import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';

/** Says once of a pallet with cases queued that no arm reaches, as the floor, since no arm can: an arm claims only the pallets on its own cell's slots, and a floor sent whole can put one where none stands (D160). */
const unreached = (hub: Hub) => {
  hub.targets.forEach(({ at, id, queue }) => {
    if (
      !queue.length ||
      hub.unreached.has(id) ||
      hub.stations.has(index(at.parent))
    ) {
      return;
    }

    hub.unreached.add(id);
    hub.events.push({
      hex: null,
      arm: null,
      event: {
        type: 'note',
        key: 'unreached',
        level: 'error',
        values: { pallet: id },
      },
    });
  });
};

export { unreached };
