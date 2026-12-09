import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Pallet } from './pallet';

// Every pallet on the board, drawn where it stands, with an arm in its cell or not (D161).
const Pallets: React.FunctionComponent = () => {
  const { targets } = useHomeContext();

  return targets.map(({ id }) => {
    return <Pallet id={id} key={id} />;
  });
};

export { Pallets };
