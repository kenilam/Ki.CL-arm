import { index } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import * as targets from 'arm/hub/targets';
import type { Hub } from 'arm/hub/state';

import { relay } from './relay';

const settle = (hub: Hub) => {
  const empty = [...hub.leaving.lines].filter((id) => {
    return (
      !hub.riders.get(id)?.length &&
      ![...hub.stations.values()].some((one) => {
        return one.bound(id);
      })
    );
  });
  const ending = hub.floor
    .filter(({ id }) => {
      return !empty.includes(id);
    })
    .flatMap((found) => {
      return lines.last(hub, found);
    })
    .map(({ hex }) => {
      return index(hex);
    });
  const done = [...hub.leaving.cells].filter((key) => {
    return !ending.includes(key) && hub.stations.get(key)!.emptied();
  });

  if (!empty.length && !done.length) {
    return;
  }

  done.forEach((key) => {
    const one = hub.stations.get(key)!;

    one.close();
    hub.stations.delete(key);
    hub.alarms.delete(one.id);
    hub.leaving.cells.delete(key);
  });
  empty.forEach((id) => {
    return hub.leaving.lines.delete(id);
  });
  hub.cells = hub.cells.filter(({ hex }) => {
    return !done.includes(index(hex));
  });
  hub.lines = hub.lines.filter(({ id }) => {
    return !empty.includes(id);
  });
  hub.targets.forEach(({ at, id }) => {
    const worked = targets.reach(at).some((hex) => {
      return hub.stations.has(index(hex));
    });

    if (!worked) {
      targets.remove(hub, id);
    }
  });
  relay(hub);
};

export { settle };
