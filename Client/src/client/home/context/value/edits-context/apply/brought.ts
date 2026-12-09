import { type Hex, index, SIDES } from 'arm/grid/hex';
import { clash, on } from 'arm/grid/layout';
import type { Landed } from 'arm/hub/structure';

import { held } from './held';
import { open } from './open';
import type { Known } from './types';

// Whether each arm's pallet and buffer slots are free where the unit lands (D121, D125), its buffer where a floor rebuilt from the draft puts it, moved only onto a free slot and off nothing set aside (D168).
const brought = ({
  floor: { arms, stations, targets },
  landed: { cells, hexes, laid },
}: {
  floor: Pick<Known, 'arms' | 'stations' | 'targets'>;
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
      const clashes = clash({
        buffer: station.layout.buffer,
        held: held({ arms, station, targets }),
        next: layout,
      });

      return (
        !clashes.length &&
        SIDES.filter((side) => {
          return taken.includes(side) || on(layout.buffer, side);
        }).every((side) => {
          return open({
            side,
            station: { ...station, hex, layout: { ...layout, buffer: null } },
            ...others,
          });
        })
      );
    });
};

export { brought };
