import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Station } from './station';

const Stations: React.FunctionComponent = () => {
  const { stations } = useHomeContext();

  return stations.map(({ arm }) => {
    return <Station arm={arm} key={arm} />;
  });
};

export { Stations };
