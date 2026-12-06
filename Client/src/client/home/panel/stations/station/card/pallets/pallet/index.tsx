import React from 'react';

import { PalletProvider } from './context';
import { Row } from './row';

const Pallet: React.FunctionComponent<{ id: string }> = ({ id }) => {
  return (
    <PalletProvider id={id}>
      <Row />
    </PalletProvider>
  );
};

export { Pallet };
