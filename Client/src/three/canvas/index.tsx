import React from 'react';

import { FiberProvider } from 'its-fine';

import { Scene } from './scene';

const Canvas: React.FunctionComponent<React.ComponentProps<typeof Scene>> = (
  props
) => {
  return (
    <FiberProvider>
      <Scene {...props} />
    </FiberProvider>
  );
};

export { Canvas };
