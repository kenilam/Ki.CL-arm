import React from 'react';

import { Case } from './case';
import { useWaiting } from './use-waiting';

const Waiting: React.FunctionComponent = () => {
  return useWaiting().map(({ own }) => {
    return <Case id={own.id} key={own.id} />;
  });
};

export { Waiting };
