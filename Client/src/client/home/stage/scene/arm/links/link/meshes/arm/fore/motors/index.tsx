import React from 'react';

import { Motor } from './motor';

// The wrist motors sit behind the elbow, so the forearm itself stays slim.
const MOTORS = [-0.07, 0, 0.07];

const Motors: React.FunctionComponent = () => {
  return MOTORS.map((x) => {
    return <Motor key={x} x={x} />;
  });
};

export { Motors };
