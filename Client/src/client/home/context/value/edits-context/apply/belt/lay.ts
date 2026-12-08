import { type Hex, neighbour, type Side } from 'arm/grid/hex';
import type { Cell, Line, Outbound } from 'arm/hub';
import * as structures from 'arm/hub/structure';

import { passing } from './passing';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

// A belt laid from `start` out through `side`, `length` cells long, its pickup arm on the last (D86, D107), added to the floor as it's meant to be. It's refused for the hub's own reasons, or when it meets a station that already works another belt or stands at its end (D100, D101); a belt it replaces no longer counts as one a station works.
const lay = ({
  belt: { arm, length, line, side, start },
  before,
  floor: { lines: laid, stations, structure },
  replacing,
}: {
  belt: { start: Hex; side: Side; length: number; line: string; arm: string };
  before: { cells: Cell[]; lines: Line[] };
  floor: Pick<Layouts, 'lines' | 'stations' | 'structure'>;
  replacing?: string;
}) => {
  const along = Array.from({ length: length - 1 }).reduce<Hex[]>(
    (cells) => {
      return [...cells, neighbour(cells[cells.length - 1], side)];
    },
    [start]
  );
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

  return passing({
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
};

export { lay };
