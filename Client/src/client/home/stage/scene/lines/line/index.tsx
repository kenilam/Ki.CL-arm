import React from 'react';

import type { Line as Spec } from 'arm/grid/layout';

import { Belt } from './belt';
import { LineProvider } from './context';
import { Riders } from './riders';

const Line: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  return (
    <LineProvider id={id}>
      <Belt />
      <Riders />
    </LineProvider>
  );
};

export { Line };
