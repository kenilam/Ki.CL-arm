import * as goals from 'arm/walker/goals';
import * as grids from 'arm/walker/grid';
import { route, search } from 'arm/walker/search';
import type { Tick } from 'arm/walker/types';

import { apart } from './apart';
import { leave } from './leave';
import { walled } from './walled';

const plan = (tick: Omit<Tick, 'dt'>) => {
  const { walker, grid } = tick;
  const from = grids.cell({ grid, at: walker.at });

  if (from < 0) {
    walled(walker);

    return;
  }

  if (grid.closed[from]) {
    leave(tick);

    return;
  }

  const blocked = grids.blocked({ grid, leaving: false, avoid: walker.avoid });
  const kept = walker.goal ? grids.cell({ grid, at: walker.goal }) : -1;
  const { cost, parent, found } = search({
    grid,
    from,
    blocked,
    until: (cell) => {
      return cell === kept && cell !== from;
    },
  });
  const to = found < 0 ? goals.pick({ ...tick, cost }) : found;

  walker.searches += 1;

  if (to < 0) {
    apart(tick);

    return;
  }

  walker.state = 'walking';
  walker.goal = grids.centre({ grid, cell: to });
  walker.path = route({ grid, blocked, parent, from: walker.at, to });
};

export { plan };
