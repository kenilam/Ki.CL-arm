import { CELL } from 'arm/walker/constants';
import type { Grid, Point } from 'arm/walker/types';

const edge = (start: number, change: number) => {
  const cell = Math.floor(start);

  if (!change) {
    return { next: Infinity, delta: Infinity };
  }

  const gap = change > 0 ? cell + 1 - start : start - cell;

  return { next: gap / Math.abs(change), delta: 1 / Math.abs(change) };
};

const crossed = ({
  grid,
  from,
  to,
}: {
  grid: Grid;
  from: Point;
  to: Point;
}) => {
  const start = {
    x: (from.x - grid.origin.x) / CELL,
    z: (from.z - grid.origin.z) / CELL,
  };
  const end = {
    x: (to.x - grid.origin.x) / CELL,
    z: (to.z - grid.origin.z) / CELL,
  };
  const step = { x: Math.sign(end.x - start.x), z: Math.sign(end.z - start.z) };
  const along = {
    x: edge(start.x, end.x - start.x),
    z: edge(start.z, end.z - start.z),
  };
  const index = (x: number, z: number) => {
    return x < 0 || z < 0 || x >= grid.columns || z >= grid.rows
      ? -1
      : z * grid.columns + x;
  };
  let [x, z] = [Math.floor(start.x), Math.floor(start.z)];
  const cells = [index(x, z)];
  const count =
    Math.abs(Math.floor(end.x) - x) + Math.abs(Math.floor(end.z) - z);

  for (let left = count; left > 0; left -= 1) {
    const corner = Math.abs(along.x.next - along.z.next) < 1e-9;

    if (corner) {
      cells.push(index(x + step.x, z), index(x, z + step.z));
      left -= 1;
    }

    const across = {
      x: corner || along.x.next < along.z.next,
      z: corner || along.z.next < along.x.next,
    };

    if (across.x) {
      x += step.x;
      along.x.next += along.x.delta;
    }

    if (across.z) {
      z += step.z;
      along.z.next += along.z.delta;
    }

    cells.push(index(x, z));
  }

  return cells;
};

export { crossed };
