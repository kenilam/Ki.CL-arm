import React from 'react';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { Pass } from './pass';

// The pass draws the floor itself, so it's there only while something is selected (D118), or while a refused move's outline flashes (D121).
const Outline: React.FunctionComponent = () => {
  const { flashed, selected } = useSceneContext();
  const id = flashed?.id ?? selected;

  return id ? <Pass id={id} /> : null;
};

export { Outline };
