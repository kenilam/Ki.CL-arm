import { index, neighbour, opposite, type Side } from 'arm/grid/hex';
import { free } from 'arm/grid/layout';

import type { Answered } from './types';

// Whether a pallet can stand on a station's slot: nothing on it or across the edge from it, no belt over it, not the buffer.
const open = ({
  side,
  station,
  stations,
  targets,
}: {
  side: Side;
  station: Answered['stations'][number];
  stations: Answered['stations'];
  targets: Answered['targets'];
}) => {
  const across = { parent: neighbour(station.hex, side), slot: opposite(side) };
  const facing = stations.find((one) => {
    return index(one.hex) === index(across.parent);
  });

  return (
    free(station.layout, side) &&
    (!facing || free(facing.layout, across.slot)) &&
    ![{ parent: station.hex, slot: side }, across].some((place) => {
      return targets.some(({ at }) => {
        return (
          index(at.parent) === index(place.parent) && at.slot === place.slot
        );
      });
    })
  );
};

export { open };
