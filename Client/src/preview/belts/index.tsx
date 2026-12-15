import React from 'react';

import { LINES } from 'arm/preview/floor';

import { Belt } from './belt';

const Belts: React.FunctionComponent = () => {
  return LINES.map(({ id }) => {
    return <Belt id={id} key={id} />;
  });
};

export { Belts };
