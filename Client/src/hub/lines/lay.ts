import { apart, extended, line as geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

import { worked } from './worked';

/** Lays every line on the floor, each run on to the furthest arm that works it; a line too short, out of reach or crossing another throws. */
const lay = (hub: Hub) => {
  hub.lines.forEach(({ cells: along, id }) => {
    if (along.length < 2) {
      throw new Error(`line ${id}: needs two cells to run between`);
    }
  });

  hub.floor = hub.lines.map(({ cells: along, id }) => {
    return geometry(id, along);
  });

  hub.floor.forEach((found) => {
    const arms = worked(hub, found);

    if (!arms.length) {
      throw new Error(`line ${found.id}: no arm within reach of it`);
    }

    // The belt runs on to the furthest arm that works it, whichever side of the line it stands on.
    found.end = extended(
      found,
      hub.cells.map(({ hex }) => {
        return hex;
      })
    ).end;
    hub.riders.set(found.id, hub.riders.get(found.id) ?? []);
  });
  [...hub.riders.keys()]
    .filter((id) => {
      return !hub.floor.some((found) => {
        return found.id === id;
      });
    })
    .forEach((id) => {
      hub.riders.delete(id);
      hub.running.delete(id);
    });

  // Belts never cross: a case on one would meet a case on the other.
  hub.floor.forEach((a, first) => {
    return hub.floor.slice(first + 1).forEach((b) => {
      if (!apart(a, b)) {
        throw new Error(`lines ${a.id} and ${b.id} cross`);
      }
    });
  });
};

export { lay };
