import { apart, extended, line as geometry } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

import { worked } from './worked';

/** Every line as laid on the floor, each run on to the furthest arm that works it; a line too short, out of reach or crossing another throws. */
const floor = ({ cells, lines }: Pick<Hub, 'cells' | 'lines'>) => {
  lines.forEach(({ cells: along, id }) => {
    if (along.length < 2) {
      throw new Error(`line ${id}: needs two cells to run between`);
    }
  });

  const laid = lines.map(({ cells: along, id }) => {
    return geometry(id, along);
  });

  laid.forEach((found) => {
    if (!worked({ cells }, found).length) {
      throw new Error(`line ${found.id}: no arm within reach of it`);
    }

    // The belt runs on to the furthest arm that works it, whichever side of the line it stands on.
    found.end = extended(
      found,
      cells.map(({ hex }) => {
        return hex;
      })
    ).end;
  });

  // Belts never cross: a case on one would meet a case on the other.
  laid.forEach((a, first) => {
    return laid.slice(first + 1).forEach((b) => {
      if (!apart(a, b)) {
        throw new Error(`lines ${a.id} and ${b.id} cross`);
      }
    });
  });

  return laid;
};

export { floor };
