import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

import { Case } from './case';

const Cases: React.FunctionComponent = () => {
  const { cells } = useHomeContext();
  const { station } = useStationContext();

  return (cells.current.get(station.arm)?.cases ?? []).map(({ id }) => {
    return <Case id={id} key={id} />;
  });
};

export { Cases };
