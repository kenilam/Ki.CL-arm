import React from 'react';

import { useStageContext } from 'arm/client/home/stage/context';

import { Notice } from './notice';

const Notices: React.FunctionComponent = () => {
  const { stations } = useStageContext();

  return stations.map(({ arm }) => {
    return <Notice arm={arm} key={arm} />;
  });
};

export { Notices };
