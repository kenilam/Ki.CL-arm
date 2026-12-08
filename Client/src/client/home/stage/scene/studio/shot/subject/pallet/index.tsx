import React from 'react';

import {
  Pallet as Drawn,
  PalletProvider,
} from 'arm/client/home/stage/scene/pallet';

import { Case } from './case';
import { PileProvider, usePileContext } from './context';

const ORIGIN: [number, number, number] = [0, 0, 0];

const Pallet: React.FunctionComponent = () => {
  const { cases } = usePileContext();

  return (
    <>
      <PalletProvider position={ORIGIN}>
        <Drawn />
      </PalletProvider>
      {cases.map(({ id }) => {
        return <Case id={id} key={id} />;
      })}
    </>
  );
};

export { Pallet, PileProvider };
