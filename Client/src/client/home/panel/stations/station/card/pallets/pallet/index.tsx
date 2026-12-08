import React from 'react';

import { Card } from './card';
import { PalletProvider } from './context';

const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  return (
    <PalletProvider id={id}>
      <Card />
    </PalletProvider>
  );
};

export { Pallet };
