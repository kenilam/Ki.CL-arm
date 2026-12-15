import React from 'react';

import { FLOOR } from 'arm/preview/floor';

import { Pallet } from './pallet';

const Pallets: React.FunctionComponent = () => {
  return FLOOR.pallets.map(({ id }) => {
    return <Pallet id={id} key={id} />;
  });
};

export { Pallets };
