import React from 'react';

import { useFloorContext } from 'arm/client/home/context';

import { Obstacle } from './obstacle';
import { useKeys } from './use-keys';

const Obstacles: React.FunctionComponent = () => {
  const { obstacles } = useFloorContext();

  useKeys();

  return obstacles.map(({ id }) => {
    return <Obstacle id={id} key={id} />;
  });
};

export { Obstacles };
