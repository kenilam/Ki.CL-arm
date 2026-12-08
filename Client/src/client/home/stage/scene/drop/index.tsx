import React from 'react';

import { Drei } from 'arm/three';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { useDropped } from './use-dropped';

const Drop: React.FunctionComponent = () => {
  const { caught } = useSceneContext();

  useDropped();

  return caught ? (
    <Drei.Line color='#4ac290' lineWidth={3} points={caught.points} segments />
  ) : null;
};

export { Drop };
