import * as hex from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// The pallets standing in this cell: its buffer, the board's on its slots, and those its station set down itself.
const usePlaced = () => {
  const { outbound, targets } = useHomeContext();
  const { station } = useStationContext();
  const here = targets.filter(({ at }) => {
    return hex.index(at.parent) === hex.index(station.hex);
  });

  return [
    ...(station.layout.buffer
      ? [{ id: 'buffer', position: station.layout.buffer }]
      : []),
    ...here.map(({ id, at }) => {
      return { id, position: layout.slot(at.slot) };
    }),
    ...(outbound[station.arm] ?? []).map((position) => {
      return { id: `extra:${position.join()}`, position };
    }),
  ];
};

export { usePlaced };
