import React from 'react';

import { Panel } from './panel';
import { Stage } from './stage';

const Contents: React.FunctionComponent = () => {
  return (
    <>
      <Stage />
      <Panel />
    </>
  );
};

export { Contents };
