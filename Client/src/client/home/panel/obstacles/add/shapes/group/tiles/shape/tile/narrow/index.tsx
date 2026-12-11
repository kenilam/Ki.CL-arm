import React from 'react';

import { Confirm } from './confirm';
import { NarrowProvider } from './context';
import { Tap } from './tap';

// Tapped, then confirmed: the panel fills a small screen, so nothing can be dragged out of it.
const Narrow: React.FunctionComponent = () => {
  return (
    <NarrowProvider>
      <Tap />
      <Confirm />
    </NarrowProvider>
  );
};

export { Narrow };
