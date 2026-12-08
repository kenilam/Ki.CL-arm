import React from 'react';

import type { Line as Spec } from 'arm/grid/layout';

import { Contents } from './contents';
import { LineProvider } from './context';

const Line: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  return (
    <LineProvider id={id}>
      <Contents />
    </LineProvider>
  );
};

export { Line };
