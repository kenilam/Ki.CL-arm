import React from 'react';

import { Case } from './case';
import { useWaiting } from './context';

const Waiting: React.FunctionComponent = () => {
  return useWaiting().map(({ own }) => {
    return <Case id={own.id} key={own.id} />;
  });
};

export { Waiting };
