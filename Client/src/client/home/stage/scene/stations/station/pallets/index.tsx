import React from 'react';

import { Pallet } from './pallet';
import { usePlaced } from './context';

const Pallets: React.FunctionComponent = () => {
  return usePlaced().map(({ id }) => {
    return <Pallet id={id} key={id} />;
  });
};

export { Pallets };
