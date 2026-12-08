import React from 'react';

import { Contents } from './contents';
import { SceneProvider } from './context';

const Scene: React.FunctionComponent = () => {
  return (
    <SceneProvider>
      <Contents />
    </SceneProvider>
  );
};

export { Scene };
