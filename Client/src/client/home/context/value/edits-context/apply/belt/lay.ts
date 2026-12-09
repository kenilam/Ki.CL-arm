import { type Hex, neighbour, type Side } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub';
import * as structures from 'arm/hub/structure';

import { laidOut } from 'arm/client/home/context/value/edits-context/apply/laid-out';
import type { Known } from 'arm/client/home/context/value/edits-context/apply/types';

import { passing } from './passing';

// A belt laid from `start` out through `side`, `length` cells long, its pickup arm on the last (D86, D107), added to the floor as it's meant to be. It's refused for the hub's own reasons, or when it meets a station that already works another belt or stands at its end (D100, D101), or when the floor it lays out moves a buffer onto a slot something holds or off cases set aside on it (D162, D168), or puts anything in an obstacle (D166); a belt it replaces no longer counts as one a station works.
const lay = ({
  belt: { arm, length, line, side, start },
  before,
  floor,
  replacing,
}: {
  belt: { start: Hex; side: Side; length: number; line: string; arm: string };
  before: { cells: Cell[]; lines: Line[] };
  floor: Pick<
    Known,
    'arms' | 'lines' | 'obstacles' | 'stations' | 'structure' | 'targets'
  >;
  replacing?: string;
}) => {
  const along = Array.from({ length: length - 1 }).reduce<Hex[]>(
    (cells) => {
      return [...cells, neighbour(cells[cells.length - 1], side)];
    },
    [start]
  );
  const { lines: laid, stations, structure } = floor;
  const after = {
    cells: [...before.cells, { hex: along[along.length - 1], arm }],
    lines: [...before.lines, { id: line, cells: along }],
  };
  const reason = structures.rules(
    { ...structure, floor: laid },
    after.cells,
    after.lines
  );

  if (reason) {
    return { reason };
  }

  const passed = passing({
    after,
    arm,
    leaving: {
      ...structure.leaving,
      lines: new Set([
        ...structure.leaving.lines,
        ...(replacing ? [replacing] : []),
      ]),
    },
    line,
    stations,
  });

  if (passed.reason) {
    return passed;
  }

  const refused = laidOut({ cells: after.cells, floor, lines: after.lines });

  return refused ? { reason: refused } : passed;
};

export { lay };
