import React from 'react';

import * as Drawn from 'arm/scene';

import { Case } from './case';
import { PileProvider, usePileContext } from './context';

const ORIGIN: [number, number, number] = [0, 0, 0];

const Pallet: React.FunctionComponent = () => {
  const { cases } = usePileContext();

  return (
    <>
      <Drawn.PalletProvider position={ORIGIN}>
        <Drawn.Pallet />
      </Drawn.PalletProvider>
      {cases.map(({ id }) => {
        return <Case id={id} key={id} />;
      })}
    </>
  );
};

export { Pallet, PileProvider };
