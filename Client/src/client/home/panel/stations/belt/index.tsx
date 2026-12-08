import React from 'react';

import { Card } from './card';
import { BeltProvider } from './context';

const Belt: React.FunctionComponent<{ id: string }> = ({ id }) => {
  return (
    <BeltProvider id={id}>
      <Card />
    </BeltProvider>
  );
};

export { Belt };
