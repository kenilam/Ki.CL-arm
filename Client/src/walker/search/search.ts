import type { Grid } from 'arm/walker/types';

import { queue } from './queue';

const STEPS = {
  x: [1, -1, 0, 0, 1, 1, -1, -1],
  z: [0, 0, 1, -1, 1, -1, 1, -1],
  length: [1, 1, 1, 1, Math.SQRT2, Math.SQRT2, Math.SQRT2, Math.SQRT2],
};

const search = ({
  grid,
  from,
  blocked,
  until = () => {
    return false;
  },
}: {
  grid: Grid;
  from: number;
  blocked: Uint8Array;
  until?: (cell: number) => boolean;
}) => {
  const { columns, rows } = grid;
  const cost = new Float64Array(columns * rows).fill(Infinity);
  const parent = new Int32Array(columns * rows).fill(-1);
  const open = queue();

  cost[from] = 0;
  open.push(from, 0);

  while (open.size()) {
    const at = open.cost();
    const cell = open.pop();

    if (at > cost[cell]) {
      continue;
    }

    if (until(cell)) {
      return { cost, parent, found: cell };
    }

    const column = cell % columns;
    const row = (cell - column) / columns;

    for (let way = 0; way < 8; way += 1) {
      const x = column + STEPS.x[way];
      const z = row + STEPS.z[way];
      const next = z * columns + x;
      const outside = x < 0 || z < 0 || x >= columns || z >= rows;
      // No corner cut: a diagonal step needs both squares beside it free. The square it starts from doesn't count, so a walker standing within its reach of something can still step out.
      const cut =
        STEPS.length[way] > 1 &&
        (blocked[row * columns + x] || blocked[z * columns + column]);

      if (outside || blocked[next] || cut) {
        continue;
      }

      const through = at + STEPS.length[way];

      if (through < cost[next]) {
        cost[next] = through;
        parent[next] = cell;
        open.push(next, through);
      }
    }
  }

  return { cost, parent, found: -1 };
};

export { search, STEPS };
