import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import { Case } from './case';

// The cases knocked loose where no arm stands, where they lie (D178).
const Loose: React.FunctionComponent = () => {
  const { loose } = useHomeContext();

  return loose.map((spec) => {
    return <Case key={spec.id} {...spec} />;
  });
};

export { Loose };
