import React from 'react';

import { Body } from 'arm/client/home/stage/scene/obstacles/obstacle/body/body';
import { BodyProvider } from 'arm/client/home/stage/scene/obstacles/obstacle/body/context';

const Plain: React.FunctionComponent = () => {
  return (
    <BodyProvider depthWrite renderOrder={0} transparent={false}>
      <Body />
    </BodyProvider>
  );
};

export { Plain };
