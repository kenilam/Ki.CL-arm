import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';
import { body } from 'arm/walker/body';
import * as grids from 'arm/walker/grid';
import { STEPS } from 'arm/walker/search';
import type { Point, Tick } from 'arm/walker/types';

import { walled } from './walled';

/** With no way anywhere, it steps to the free square beside it that takes it furthest from everything it touches or holds for, all of them together, and plans again from there. Only once no square takes it further is it walled in (D188). */
const apart = ({ walker, sight, grid }: Omit<Tick, 'dt'>) => {
  const from = grids.cell({ grid, at: walker.at });
  const own = body(walker);
  const near = [
    ...walker.avoid,
    ...sight.walkers.filter((other) => {
      return place.collide(own, other);
    }),
  ];
  const far = ({ x, z }: Point) => {
    return near.reduce((sum, { min, max }: Box) => {
      return sum + Math.hypot(x - (min.x + max.x) / 2, z - (min.z + max.z) / 2);
    }, 0);
  };
  const free = (column: number, row: number) => {
    const cell = row * grid.columns + column;
    const inside =
      column >= 0 && column < grid.columns && row >= 0 && row < grid.rows;

    return inside && !grid.standing[cell] && !grid.closed[cell];
  };
  const [column, row] = [from % grid.columns, Math.floor(from / grid.columns)];
  const best = STEPS.x
    .map((x, way) => {
      const [to, z] = [column + x, row + STEPS.z[way]];
      // No corner cut, as in the search.
      const open = free(to, z) && free(to, row) && free(column, z);
      const at = grids.centre({ grid, cell: z * grid.columns + to });

      return open ? { at, far: far(at) } : null;
    })
    .reduce<{ at: Point; far: number } | null>((kept, one) => {
      return one && (!kept || one.far > kept.far) ? one : kept;
    }, null);

  if (!near.length || !best || best.far <= far(walker.at)) {
    walled(walker);

    return;
  }

  walker.leaving = true;
  walker.state = 'walking';
  walker.goal = best.at;
  walker.path = [best.at];
};

export { apart };
