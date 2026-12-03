import React from 'react';

import { useFloorContext } from 'arm/client/home/context';

import { Obstacle } from './obstacle';

const Obstacles: React.FunctionComponent = () => {
  const { obstacles } = useFloorContext();

  return obstacles.map(({ id }) => {
    return <Obstacle id={id} key={id} />;
  });
};

export { Obstacles };
