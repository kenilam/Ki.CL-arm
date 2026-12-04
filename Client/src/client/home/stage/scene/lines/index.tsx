import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Line } from './line';

const Lines: React.FunctionComponent = () => {
  const { lines } = useHomeContext();

  return lines.map(({ id }) => {
    return <Line id={id} key={id} />;
  });
};

export { Lines };
