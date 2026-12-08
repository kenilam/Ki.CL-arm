import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import type { Cell, Hub, Line } from 'arm/hub/state';

import { swap } from './swap';
import { swappable } from './swappable';

// A turned or resized belt is swapped whole in one step (D116), or not at all: the old one never comes off for a new one that can't go.
const redraw = (
  hub: Hub,
  id: string,
  line: Line,
  cell: Cell
): Reason | null => {
  const found = hub.floor.find((one) => {
    return one.id === id;
  });

  if (!found || hub.leaving.lines.has(id)) {
    return 'gone';
  }

  const ends = lines.last(hub, found).map(({ hex }) => {
    return index(hex);
  });
  const kept = {
    cells: hub.cells.filter(({ hex }) => {
      return !hub.leaving.cells.has(index(hex)) && !ends.includes(index(hex));
    }),
    lines: hub.lines.filter((one) => {
      return !hub.leaving.lines.has(one.id);
    }),
  };

  return (
    swappable(hub, id, ends, {
      cells: kept.cells,
      lines: kept.lines.filter((one) => {
        return one.id !== id;
      }),
    }) ??
    swap(hub, {
      cells: [...kept.cells, cell],
      ends,
      id,
      lines: kept.lines.map((one) => {
        return one.id === id ? line : one;
      }),
    })
  );
};

export { redraw };
