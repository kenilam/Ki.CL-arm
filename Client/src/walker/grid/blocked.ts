import type { Box } from 'arm/protocol';
import type { Grid } from 'arm/walker/types';

import { mark } from './mark';

const blocked = ({
  grid,
  leaving,
  avoid,
}: {
  grid: Grid;
  leaving: boolean;
  avoid: Box[];
}) => {
  const into = grid.standing.map((standing, cell) => {
    return leaving ? standing : standing | grid.closed[cell];
  });

  mark({ grid, into, boxes: avoid });

  return into;
};

export { blocked };
