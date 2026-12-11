import * as grids from 'arm/walker/grid';
import type { Grid, Point } from 'arm/walker/types';

import { clear } from './clear';

/** Starts at the middle of the square it stands in: a straight line from elsewhere in it can cut a corner the search went round. */
const route = ({
  grid,
  blocked,
  parent,
  from,
  to,
}: {
  grid: Grid;
  blocked: Uint8Array;
  parent: Int32Array;
  from: Point;
  to: number;
}) => {
  const cells: number[] = [];

  for (let cell = to; cell !== -1; cell = parent[cell]) {
    cells.unshift(cell);
  }

  const points = cells.map((cell) => {
    return grids.centre({ grid, cell });
  });
  const legs: Point[] = [];

  for (let index = 0, at = from; index < points.length;) {
    let far = index;

    while (
      far + 1 < points.length &&
      clear({ grid, blocked, from: at, to: points[far + 1] })
    ) {
      far += 1;
    }

    legs.push(points[far]);
    at = points[far];
    index = far + 1;
  }

  return legs;
};

export { route };
