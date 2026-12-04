import React from 'react';

import { Back } from './back';

import { HomeProvider } from './context';
import { Panel } from './panel';
import { Stage } from './stage';
import { Title } from './title';

const Contents: React.FunctionComponent = () => {
  return (
    <HomeProvider>
      <Title />
      <Stage />
      <Back />
      <Panel />
    </HomeProvider>
  );
};

export { Contents };
