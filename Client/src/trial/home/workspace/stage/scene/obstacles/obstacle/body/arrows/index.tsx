import React from 'react';

import { Arrow } from './arrow';

import { WAYS } from './ways';

const Arrows: React.FunctionComponent = () => {
  return (
    <>
      {WAYS.map(({ axis }) => {
        return <Arrow axis={axis} key={axis} />;
      })}
    </>
  );
};

export { Arrows };
