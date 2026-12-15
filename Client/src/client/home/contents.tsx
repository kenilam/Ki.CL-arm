import React from 'react';

import { HomeProvider } from './context';
import { Panel } from './panel';
import { Stage } from './stage';
import { Title } from './title';

const Contents: React.FunctionComponent = () => {
  return (
    <HomeProvider>
      <Title />
      <Stage />
      <Panel />
    </HomeProvider>
  );
};

export { Contents };
