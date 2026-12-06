import { type Hex, index, neighbour, SIDES } from 'arm/grid/hex';
import { layout, reaches, stretch } from 'arm/grid/layout';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';

/** The layout of the cell at `hex`: the sides it shares with other cells, and each belt within its reach as it runs past. */
const layoutOf = (hub: Pick<Hub, 'cells' | 'floor' | 'leaving'>, hex: Hex) => {
  return layout({
    shared: SIDES.filter((side) => {
      return hub.cells.some((other) => {
        return index(other.hex) === index(neighbour(hex, side));
      });
    }),
    belts: hub.floor
      .filter((found) => {
        return reaches(found, hex);
      })
      .map((found) => {
        const arms = lines.worked(hub, found);
        const here = arms.find((one) => {
          return index(one.hex) === index(hex);
        })!;

        return stretch(found, hex, {
          end: lines.last(hub, found).some((one) => {
            return index(one.hex) === index(hex);
          }),
          downstream: arms
            .filter((one) => {
              return (
                !hub.leaving.lines.has(found.id) &&
                !hub.leaving.cells.has(index(one.hex)) &&
                one.along > here.along + 1e-6
              );
            })
            .map((one) => {
              return one.hex;
            }),
        });
      }),
  });
};

export { layoutOf };
