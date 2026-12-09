import type * as room from 'arm/hub/room';
import type { Cell, Hub, Line } from 'arm/hub/state';

import { check } from './check';
import { next } from './next';
import { rebind } from './rebind';
import { relay } from './relay';

const change = (hub: Hub, cells: Cell[], lines: Line[], before: room.Floor) => {
  const after = next(hub, cells, lines);
  const refused = check(hub, cells, lines, after, before);

  if (refused) {
    return refused;
  }

  const starting = [...after.leaving.cells].filter((key) => {
    return !hub.leaving.cells.has(key);
  });

  hub.cells = after.cells;
  hub.lines = after.lines;
  hub.leaving = after.leaving;
  relay(hub);
  rebind(hub);
  starting.forEach((key) => {
    return hub.stations.get(key)!.leave();
  });

  return null;
};

export { change };
