import React from 'react';

import {
  Pallet as Drawn,
  PalletProvider,
} from 'arm/client/home/stage/scene/pallet';
import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';
import { usePlaced } from 'arm/client/home/stage/scene/stations/station/pallets/use-placed';

// The buffer and what an arm sets out aren't pallets of their own, so they're outlined with their arm (D125).
const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const { station } = useStationContext();
  const placed = usePlaced().find((one) => {
    return one.id === id;
  });

  return placed ? (
    <group userData={{ selection: station.arm }}>
      <PalletProvider position={placed.position}>
        <Drawn />
      </PalletProvider>
    </group>
  ) : null;
};

export { Pallet };
