import React from 'react';

import { Back } from 'arm/client/back';

import { FloorProvider } from './context';
import { Panel } from './panel';
import { Stage } from './stage';
import { Title } from './title';

const Contents: React.FunctionComponent = () => {
  return (
    <FloorProvider>
      <Title />
      <Stage />
      <Back />
      <Panel />
    </FloorProvider>
  );
};

export { Contents };
