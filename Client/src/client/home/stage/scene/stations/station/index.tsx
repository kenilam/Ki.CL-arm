import React from 'react';

import { Contents } from './contents';
import { StationProvider, type Station as Spec } from './context';

const Station: React.FunctionComponent<Pick<Spec, 'arm'>> = ({ arm }) => {
  return (
    <StationProvider arm={arm}>
      <Contents />
    </StationProvider>
  );
};

export { Station };
