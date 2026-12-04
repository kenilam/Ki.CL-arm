import React from 'react';

import { Saved } from './saved';
import { Shipped } from './shipped';
import { Stale } from './stale';

const Presets: React.FunctionComponent = () => {
  return (
    <>
      <Stale />
      <Shipped />
      <Saved />
    </>
  );
};

export { Presets };
