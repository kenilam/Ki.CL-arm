import React from 'react';

import { Open } from './open';
import { Panel } from './panel';
import { Stage } from './stage';

const Contents: React.FunctionComponent = () => {
  return (
    <>
      <Stage />
      <Open />
      <Panel />
    </>
  );
};

export { Contents };
