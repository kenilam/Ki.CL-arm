import { at, index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';

/** Hands each loose case the hub holds to the arm of the cell it lies in, with the next tick; one in a cell with no arm, or outside every cell, the floor says once (D178). */
const hand = (hub: Hub) => {
  hub.loose.forEach(({ own, to }, id) => {
    const one = hub.stations.get(index(at(own.at)));

    if (one) {
      one.hand(own, to);
      hub.loose.delete(id);
      hub.stranded.delete(id);

      return;
    }

    if (hub.stranded.has(id)) {
      return;
    }

    hub.stranded.add(id);
    hub.events.push({
      hex: null,
      arm: null,
      event: {
        type: 'note',
        key: 'unreachable',
        level: 'warning',
        values: { case: id },
      },
    });
  });
};

export { hand };
