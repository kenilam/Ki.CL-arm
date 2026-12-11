import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Obstacle } from './obstacle';
import { useKeys } from './use-keys';

const Obstacles: React.FunctionComponent = () => {
  const { obstacles } = useHomeContext();

  useKeys();

  // A walker is drawn where it walks, not where it was put (D188).
  return obstacles
    .filter(({ shape }) => {
      return shape !== 'walker';
    })
    .map(({ id }) => {
      return <Obstacle id={id} key={id} />;
    });
};

export { Obstacles };
