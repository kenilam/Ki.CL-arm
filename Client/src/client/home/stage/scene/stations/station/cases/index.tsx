import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

import { Case } from './case';
import { useWaiting } from './use-waiting';

const Cases: React.FunctionComponent = () => {
  const { cells } = useHomeContext();
  const { station } = useStationContext();
  const waiting = useWaiting();
  const ids = [
    ...(cells.current.get(station.arm)?.cases ?? []),
    ...waiting.map(({ spec }) => {
      return spec;
    }),
  ].map(({ id }) => {
    return id;
  });

  return ids.map((id) => {
    return <Case id={id} key={id} />;
  });
};

export { Cases };
