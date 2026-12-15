import React from 'react';

import { childCentre } from 'arm/grid/child';

import * as Drawn from 'arm/scene';

import { FLOOR } from 'arm/preview/floor';

import { Cases } from './cases';

// A pallet on its slot with its pile, as the floor draws one no arm has taken.
const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const target = FLOOR.pallets.find((one) => {
    return one.id === id;
  });
  const at = target ? childCentre(target.at) : null;

  return at ? (
    <>
      <Drawn.PalletProvider position={[at.x, 0, at.z]}>
        <Drawn.Pallet />
      </Drawn.PalletProvider>
      <Cases id={id} />
    </>
  ) : null;
};

export { Pallet };
