import React from 'react';

import { useFloorContext } from 'arm/client/home/context';

import { useLineContext } from 'arm/client/home/stage/scene/lines/line/context';

import { Rider } from './rider';

const Riders: React.FunctionComponent = () => {
  const { riders } = useFloorContext();
  const { line } = useLineContext();
  const riding = riders.current.get(line.id)?.riders ?? [];

  return riding.map(({ id }) => {
    return <Rider id={id} key={id} />;
  });
};

export { Riders };
