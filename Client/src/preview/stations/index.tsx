import React from 'react';

import { STATIONS } from 'arm/preview/floor';

import { Station } from './station';

const Stations: React.FunctionComponent = () => {
  return STATIONS.map(({ arm }) => {
    return <Station arm={arm} key={arm} />;
  });
};

export { Stations };
