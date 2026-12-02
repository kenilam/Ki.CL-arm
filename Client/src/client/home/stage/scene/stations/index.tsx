import React from 'react';

import { useFloorContext } from 'arm/client/home/context';

import { Station } from './station';

const Stations: React.FunctionComponent = () => {
  const { stations } = useFloorContext();

  return stations.map(({ arm }) => {
    return <Station arm={arm} key={arm} />;
  });
};

export { Stations };
