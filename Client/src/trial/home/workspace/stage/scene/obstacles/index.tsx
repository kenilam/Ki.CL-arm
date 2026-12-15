import React from 'react';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { useKeys } from './use-keys';
import { Obstacle } from './obstacle';

const Obstacles: React.FunctionComponent = () => {
  const { standing } = useStageContext();

  useKeys();

  return (
    <>
      {standing.map((id) => {
        return <Obstacle id={id} key={id} />;
      })}
    </>
  );
};

export { Obstacles };
