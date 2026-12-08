import React from 'react';

import { Belt } from './belt';
import { Riders } from './riders';
import { useCarried } from './use-carried';

const Contents: React.FunctionComponent = () => {
  return (
    <group ref={useCarried()}>
      <Belt />
      <Riders />
    </group>
  );
};

export { Contents };
