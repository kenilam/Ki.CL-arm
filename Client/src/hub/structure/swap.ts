import { index } from 'arm/grid/hex';
import * as obstacles from 'arm/hub/obstacles';
import type { Cell, Hub, Line } from 'arm/hub/state';

import { abandon } from './abandon';
import { change } from './change';

// The belt `id` and its end arms come off at once, so the floor given is checked without them; when it's refused, they're put back as they were.
const swap = (
  hub: Hub,
  {
    cells,
    ends,
    id,
    lines,
  }: {
    cells: Cell[];
    ends: string[];
    id: string;
    lines: Line[];
  }
) => {
  const was = { cells: hub.cells, lines: hub.lines };
  const before = obstacles.room(hub);
  const old = ends.map((key) => {
    return hub.stations.get(key)!;
  });

  hub.cells = hub.cells.filter(({ hex }) => {
    return !ends.includes(index(hex));
  });
  hub.lines = hub.lines.filter((one) => {
    return one.id !== id;
  });
  ends.forEach((key) => {
    hub.stations.delete(key);
  });

  const reason = change(hub, cells, lines, before);

  if (reason) {
    hub.cells = was.cells;
    hub.lines = was.lines;
    old.forEach((one) => {
      hub.stations.set(index(one.hex), one);
    });

    return reason;
  }

  old.forEach((one) => {
    one.close();
    hub.alarms.delete(one.id);
  });
  abandon(hub);

  return null;
};

export { swap };
