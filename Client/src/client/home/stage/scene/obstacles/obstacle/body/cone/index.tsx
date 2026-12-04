import React from 'react';

import { sizeOf } from 'arm/client/home/shapes';

import { useBodyContext } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

const Cone: React.FunctionComponent = () => {
  const { box } = useBodyContext();

  if (!box) {
    return null;
  }

  const [w, h] = sizeOf(box);

  return <coneGeometry args={[w / 2, h, 32]} />;
};

export { Cone };
