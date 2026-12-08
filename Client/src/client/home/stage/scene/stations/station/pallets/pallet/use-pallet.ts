import { childCentre } from 'arm/grid/child';

import { useHomeContext } from 'arm/client/home/context';

import { useFollow } from 'arm/client/home/stage/scene/use-follow';
import { useMove } from 'arm/client/home/stage/scene/use-move';
import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';
import { usePlaced } from 'arm/client/home/stage/scene/stations/station/pallets/use-placed';

// A pallet on a slot is moved by dragging it, its cases with it (D121); the buffer and what an arm sets out aren't pallets of their own.
const usePallet = ({ id }: { id: string }) => {
  const { targets } = useHomeContext();
  const { station } = useStationContext();
  const target = targets.find((one) => {
    return one.id === id;
  });
  const move = useMove({
    from: target ? childCentre(target.at) : { x: 0, z: 0 },
    id,
    kind: 'pallet',
  });

  return {
    placed: usePlaced().find((one) => {
      return one.id === id;
    }),
    follow: useFollow({
      follows: (moving) => {
        return moving.kind === 'pallet' && moving.id === id;
      },
    }),
    handlers: target ? move : {},
    // The buffer and what an arm sets out are outlined with their arm (D125).
    selection: target ? id : station.arm,
  };
};

export { usePallet };
