import React from 'react';

import {
  Pallet as Drawn,
  PalletProvider,
} from 'arm/client/home/stage/scene/pallet';

import { usePallet } from './use-pallet';

const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const { follow, handlers, placed, selection } = usePallet({ id });

  return placed ? (
    <group {...handlers} ref={follow} userData={{ selection }}>
      <PalletProvider position={placed.position}>
        <Drawn />
      </PalletProvider>
    </group>
  ) : null;
};

export { Pallet };
