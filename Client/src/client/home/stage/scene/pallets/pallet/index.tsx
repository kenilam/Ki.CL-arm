import React from 'react';

import * as Drawn from 'arm/scene';

import { Cases } from './cases';
import { usePallet } from './use-pallet';

const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const { follow, handlers, position, waiting } = usePallet({ id });

  return position ? (
    <>
      <group {...handlers} ref={follow} userData={{ selection: id }}>
        <Drawn.PalletProvider position={position}>
          <Drawn.Pallet />
        </Drawn.PalletProvider>
      </group>
      {waiting ? <Cases id={id} /> : null}
    </>
  ) : null;
};

export { Pallet };
