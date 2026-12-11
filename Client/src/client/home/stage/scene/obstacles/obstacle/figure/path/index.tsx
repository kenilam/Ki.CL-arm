import React from 'react';

import { Drei } from 'arm/three';

import { usePath } from './use-path';

// Green, as what's selected is outlined.
const Path: React.FunctionComponent = () => {
  const { lift, line } = usePath();

  return (
    <Drei.Line
      color='#4ac290'
      lineWidth={2}
      points={[
        [0, lift, 0],
        [0, lift, 0],
      ]}
      ref={line}
    />
  );
};

export { Path };
