import React from 'react';

import { Board } from './board';
import { BOARDS } from './context';
import { usePalletContext } from './context';

const Pallet: React.FunctionComponent = () => {
  const { position } = usePalletContext();

  return (
    <group position={position}>
      {BOARDS.map(({ at }) => {
        return <Board id={at.join()} key={at.join()} />;
      })}
    </group>
  );
};

export { Pallet };
export { PalletProvider } from './context';
