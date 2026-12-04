import React from 'react';

import { sizeOf } from 'arm/client/home/shapes';

import { useBodyContext } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

const Box: React.FunctionComponent = () => {
  const { box } = useBodyContext();

  if (!box) {
    return null;
  }

  const [w, h, d] = sizeOf(box);

  return <boxGeometry args={[w, h, d]} />;
};

export { Box };
