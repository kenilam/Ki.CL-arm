import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// The arm's own pallets: its buffer and what it sets out. Pallets on the board are drawn where they stand by the floor (D161).
const usePlaced = () => {
  const { outbound } = useHomeContext();
  const { station } = useStationContext();

  return [
    ...(station.layout.buffer
      ? [{ id: 'buffer', position: station.layout.buffer }]
      : []),
    ...(outbound[station.arm] ?? []).map((position) => {
      return { id: `extra:${position.join()}`, position };
    }),
  ];
};

export { usePlaced };
