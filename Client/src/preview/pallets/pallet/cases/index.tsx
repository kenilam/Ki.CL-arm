import React from 'react';

import { FLOOR } from 'arm/preview/floor';

import { Case } from './case';

const Cases: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const target = FLOOR.pallets.find((one) => {
    return one.id === id;
  });

  return (target?.cases ?? []).map((spec) => {
    return <Case id={spec.id} key={spec.id} />;
  });
};

export { Cases };
