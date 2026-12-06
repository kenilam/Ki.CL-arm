import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';

import { relay } from './relay';

const settle = (hub: Hub) => {
  const gone = {
    cells: [...hub.leaving.cells].filter((key) => {
      return hub.stations.get(key)!.emptied();
    }),
    lines: [...hub.leaving.lines].filter((id) => {
      return (
        !hub.riders.get(id)?.length &&
        ![...hub.stations.values()].some((one) => {
          return one.bound(id);
        })
      );
    }),
  };

  if (!gone.cells.length && !gone.lines.length) {
    return;
  }

  gone.cells.forEach((key) => {
    const one = hub.stations.get(key)!;

    one.close();
    hub.stations.delete(key);
    hub.alarms.delete(one.id);
    hub.leaving.cells.delete(key);
  });
  gone.lines.forEach((id) => {
    return hub.leaving.lines.delete(id);
  });
  hub.cells = hub.cells.filter(({ hex }) => {
    return !gone.cells.includes(index(hex));
  });
  hub.lines = hub.lines.filter(({ id }) => {
    return !gone.lines.includes(id);
  });
  relay(hub);
};

export { settle };
