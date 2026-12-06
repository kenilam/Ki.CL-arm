import React from 'react';

import { Card } from './card';
import { StationProvider } from './context';

const Station: React.FunctionComponent<{ arm: string }> = ({ arm }) => {
  return (
    <StationProvider arm={arm}>
      <Card />
    </StationProvider>
  );
};

export { Station };
