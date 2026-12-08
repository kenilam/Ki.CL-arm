import { index, neighbour, opposite } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Cell, Line } from 'arm/hub';
import * as lines from 'arm/hub/lines';
import * as stations from 'arm/hub/stations';

import { covered } from './covered';
import type { Answered, Reason } from './types';

// What stands where a redrawn or moved belt would run (D116, D125): an obstacle over any of its cells, a station other than its own arms on any but its first, or a pallet on a slot a belt would pass over, found the way the hub finds one.
const obstructed = ({
  floor: { obstacles, structure, targets },
  laid,
  line,
  own,
}: {
  floor: Pick<Answered, 'obstacles' | 'structure' | 'targets'>;
  laid: { cells: Cell[]; lines: Line[] };
  line: Line;
  own: Cell[];
}): Reason | null => {
  const [, ...along] = line.cells.map(index);
  const standing = laid.cells
    .filter((one) => {
      return !own.includes(one);
    })
    .map(({ hex }) => {
      return index(hex);
    });
  const drawn = { ...laid, leaving: structure.leaving };
  const under = () => {
    const floor = lines.floor(drawn);

    return targets.some(({ at }) => {
      const across = {
        parent: neighbour(at.parent, at.slot),
        slot: opposite(at.slot),
      };

      return [at, across].some(({ parent, slot }) => {
        return (
          standing.includes(index(parent)) &&
          stations.layoutOf({ ...drawn, floor }, parent).belts.some((one) => {
            return layout.under(one, slot);
          })
        );
      });
    });
  };

  if (
    line.cells.some((hex) => {
      return covered({ hex, obstacles });
    })
  ) {
    return 'blocked';
  }

  if (
    along.some((key) => {
      return standing.includes(key);
    })
  ) {
    return 'cell_taken';
  }

  return under() ? 'slot_taken' : null;
};

export { obstructed };
