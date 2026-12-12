import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import * as Body from 'arm/client/home/stage/scene/obstacles/obstacle/body';
import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';
import { Figure } from 'arm/client/home/stage/scene/obstacles/obstacle/figure';

const SOLID = { true: Body.Selected, false: Body.Plain };

// A walker is drawn as a person, the same selected or not (D188).
const VARIANTS = {
  block: SOLID,
  post: SOLID,
  cone: SOLID,
  wall: SOLID,
  walker: { true: Figure, false: Figure },
};

const Drawing: React.FunctionComponent = () => {
  const { selected } = useHomeContext();
  const { box } = useObstacleContext();

  if (!box) {
    return null;
  }

  const Variant =
    VARIANTS[box.shape][String(selected === box.id) as 'true' | 'false'];

  return <Variant />;
};

export { Drawing };
