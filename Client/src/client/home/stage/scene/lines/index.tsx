import React from 'react';

import { useFloorContext } from 'arm/client/home/context';

import { Line } from './line';

const Lines: React.FunctionComponent = () => {
  const { lines } = useFloorContext();

  return lines.map(({ id }) => {
    return <Line id={id} key={id} />;
  });
};

export { Lines };
