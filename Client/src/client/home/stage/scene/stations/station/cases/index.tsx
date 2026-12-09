import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

import { Case } from './case';

// The cases the arm's cell has: on its pallets, its buffer and what it sets out. A pallet no arm has taken draws its own (D161).
const Cases: React.FunctionComponent = () => {
  const { cells } = useHomeContext();
  const { station } = useStationContext();

  return (cells.current.get(station.arm)?.cases ?? []).map(({ id }) => {
    return <Case id={id} key={id} />;
  });
};

export { Cases };
