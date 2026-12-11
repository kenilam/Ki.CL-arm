import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';
import type { Grid } from 'arm/walker/types';

import { centre } from './centre';
import { footprint } from './footprint';
import { span } from './span';

const mark = ({
  grid,
  into,
  boxes,
}: {
  grid: Grid;
  into: Uint8Array;
  boxes: Box[];
}) => {
  boxes.forEach((box) => {
    const { columns, rows } = span({ grid, ...place.enclose(box) });

    for (let row = rows[0]; row <= rows[1]; row += 1) {
      for (let column = columns[0]; column <= columns[1]; column += 1) {
        const cell = row * grid.columns + column;
        const at = centre({ grid, cell });

        if (place.collide(footprint({ grid, at }), box)) {
          into[cell] = 1;
        }
      }
    }
  });
};

export { mark };
