import React from 'react';

import {
  Pallet as Drawn,
  PalletProvider,
} from 'arm/client/home/stage/scene/pallet';

import { Cases } from './cases';
import { usePallet } from './use-pallet';

const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const { follow, handlers, position, waiting } = usePallet({ id });

  return position ? (
    <>
      <group {...handlers} ref={follow} userData={{ selection: id }}>
        <PalletProvider position={position}>
          <Drawn />
        </PalletProvider>
      </group>
      {waiting ? <Cases id={id} /> : null}
    </>
  ) : null;
};

export { Pallet };
