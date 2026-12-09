import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Case } from './case';

// A pallet's cases while no arm has taken it; an arm that has draws them as it moves them.
const Cases: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const { targets } = useHomeContext();
  const target = targets.find((one) => {
    return one.id === id;
  });

  return (target?.cases ?? []).map((spec) => {
    return <Case id={spec.id} key={spec.id} />;
  });
};

export { Cases };
