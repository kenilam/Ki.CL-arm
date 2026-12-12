import * as grids from 'arm/walker/grid';
import { route, search } from 'arm/walker/search';
import type { Tick } from 'arm/walker/types';

import { walled } from './walled';

const leave = ({ walker, grid }: Pick<Tick, 'walker' | 'grid'>) => {
  const blocked = grids.blocked({ grid, leaving: true, avoid: [] });
  const { parent, found } = search({
    grid,
    from: grids.cell({ grid, at: walker.at }),
    blocked,
    until: (cell) => {
      return !grid.closed[cell];
    },
  });

  walker.searches += 1;

  if (found < 0) {
    walled(walker);

    return;
  }

  walker.leaving = true;
  walker.state = 'walking';
  walker.avoid = [];
  walker.goal = grids.centre({ grid, cell: found });
  walker.path = route({ grid, blocked, parent, from: walker.at, to: found });
};

export { leave };
