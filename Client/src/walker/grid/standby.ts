import * as hex from 'arm/grid/hex';
import type { Grid, Sight } from 'arm/walker/types';

import { centre } from './centre';
import { span } from './span';

const standby = ({ grid, closed }: { grid: Grid } & Pick<Sight, 'closed'>) => {
  closed.forEach((key) => {
    const { x, z } = hex.centre(hex.parse(key));
    const { columns, rows } = span({
      grid,
      min: { x: x - hex.RADIUS, z: z - hex.RADIUS },
      max: { x: x + hex.RADIUS, z: z + hex.RADIUS },
    });

    for (let row = rows[0]; row <= rows[1]; row += 1) {
      for (let column = columns[0]; column <= columns[1]; column += 1) {
        const cell = row * grid.columns + column;

        if (hex.index(hex.at(centre({ grid, cell }))) === key) {
          grid.closed[cell] = 1;
        }
      }
    }
  });
};

export { standby };
