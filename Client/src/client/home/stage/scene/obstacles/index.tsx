import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Obstacle } from './obstacle';
import { useKeys } from './use-keys';

const Obstacles: React.FunctionComponent = () => {
  const { obstacles } = useHomeContext();

  useKeys();

  return obstacles.map(({ id }) => {
    return <Obstacle id={id} key={id} />;
  });
};

export { Obstacles };
