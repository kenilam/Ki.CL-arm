import React from 'react';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { useFollow } from './use-follow';

const Notice: React.FunctionComponent = () => {
  const { skipped, stopped } = useStageContext();
  const place = useFollow();

  if (!skipped && !stopped) {
    return null;
  }

  return <group ref={place} />;
};

export { Notice };
