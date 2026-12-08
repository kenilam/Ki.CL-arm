import { type Hex, index, SIDES } from 'arm/grid/hex';
import { kept, on } from 'arm/grid/layout';
import type { Landed } from 'arm/hub/structure';

import { open } from './open';
import type { Answered } from './types';

// Whether each arm's pallet and buffer slots are free where the unit lands (D121, D125).
const brought = ({
  floor: { stations, targets },
  landed: { cells, hexes, laid },
}: {
  floor: Pick<Answered, 'stations' | 'targets'>;
  landed: Pick<Landed, 'cells' | 'hexes' | 'laid'>;
}) => {
  const ours = (hex: Hex) => {
    return cells.some((cell) => {
      return index(cell.hex) === index(hex);
    });
  };
  const others = {
    stations: stations.filter(({ hex }) => {
      return !ours(hex);
    }),
    targets: targets.filter(({ at }) => {
      return !ours(at.parent);
    }),
  };

  return stations
    .filter(({ hex }) => {
      return ours(hex);
    })
    .every((station) => {
      const hex = hexes.get(index(station.hex))!;
      const layout = laid.layouts.get(index(hex))!;
      const taken = targets
        .filter(({ at }) => {
          return index(at.parent) === index(station.hex);
        })
        .map(({ at }) => {
          return at.slot;
        });
      const buffer = kept({
        buffer: station.layout.buffer,
        next: layout,
        taken,
      });

      return SIDES.filter((side) => {
        return taken.includes(side) || on(buffer, side);
      }).every((side) => {
        return open({
          side,
          station: { ...station, hex, layout: { ...layout, buffer: null } },
          ...others,
        });
      });
    });
};

export { brought };
