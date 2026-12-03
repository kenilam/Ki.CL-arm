import React from 'react';

import { Ground } from './ground';
import { Lines } from './lines';
import { Obstacles } from './obstacles';
import { Stations } from './stations';
import { View } from './view';

const Scene: React.FunctionComponent = () => {
  return (
    <>
      <View />
      <Ground />
      <Lines />
      <Stations />
      <Obstacles />
    </>
  );
};

export { Scene };
