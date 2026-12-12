import { covers, onLine, type Line } from 'arm/grid/layout';
import type { Grid } from 'arm/walker/types';

import { centre } from './centre';
import { footprint } from './footprint';
import { span } from './span';

const belts = ({
  grid,
  into,
  lines,
}: {
  grid: Grid;
  into: Uint8Array;
  lines: Line[];
}) => {
  lines.forEach((line) => {
    const ends = [line.start, line.end].flatMap((distance) => {
      return [-line.width / 2, line.width / 2].map((lateral) => {
        return onLine(line, distance, lateral);
      });
    });
    const { columns, rows } = span({
      grid,
      min: {
        x: Math.min(
          ...ends.map(({ x }) => {
            return x;
          })
        ),
        z: Math.min(
          ...ends.map(({ z }) => {
            return z;
          })
        ),
      },
      max: {
        x: Math.max(
          ...ends.map(({ x }) => {
            return x;
          })
        ),
        z: Math.max(
          ...ends.map(({ z }) => {
            return z;
          })
        ),
      },
    });

    for (let row = rows[0]; row <= rows[1]; row += 1) {
      for (let column = columns[0]; column <= columns[1]; column += 1) {
        const cell = row * grid.columns + column;

        if (covers(line, footprint({ grid, at: centre({ grid, cell }) }))) {
          into[cell] = 1;
        }
      }
    }
  });
};

export { belts };
