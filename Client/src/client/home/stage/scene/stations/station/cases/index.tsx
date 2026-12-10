import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

import { Case } from './case';

// The cases the arm's cell has: on its pallets, its buffer and what it sets out. A pallet no arm works draws its own, though the arm holds its pile (D161, D178).
const Cases: React.FunctionComponent = () => {
  const { cells, targets } = useHomeContext();
  const { station } = useStationContext();
  const drawn = new Set(
    targets
      .filter(({ claimed }) => {
        return claimed === null;
      })
      .flatMap(({ cases }) => {
        return cases.map(({ id }) => {
          return id;
        });
      })
  );

  return (cells.current.get(station.arm)?.cases ?? [])
    .filter(({ id }) => {
      return !drawn.has(id);
    })
    .map(({ id }) => {
      return <Case id={id} key={id} />;
    });
};

export { Cases };
