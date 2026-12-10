import { index } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';

import { abandon } from './abandon';
import { relay } from './relay';

/**
 * Takes off what was left to go once it's done: a belt once nothing rides
 * it, no arm sends a case onto it, and no case lies in an end arm's pick
 * zone on it, since it stands on the belt until it's lifted away; and an
 * arm once it's emptied and no belt that stays ends at it.
 */
const settle = (hub: Hub) => {
  const empty = [...hub.leaving.lines].filter((id) => {
    return (
      !hub.riders.get(id)?.length &&
      [...hub.stations.values()].every((one) => {
        return !one.bound(id) && one.clear(id);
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
  abandon(hub);
  relay(hub);
};

export { settle };
