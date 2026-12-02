import React from 'react';

import {
  Pallet as Drawn,
  PalletProvider,
} from 'arm/client/home/stage/scene/context';
import { usePlaced } from 'arm/client/home/stage/scene/stations/station/pallets/use-placed';

const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const placed = usePlaced().find((one) => {
    return one.id === id;
  });

  return placed ? (
    <PalletProvider position={placed.position}>
      <Drawn />
    </PalletProvider>
  ) : null;
};

export { Pallet };
