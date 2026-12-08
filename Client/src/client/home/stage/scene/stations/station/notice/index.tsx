import React from 'react';

import { usePlace } from './use-place';

// How high over its base an arm's badge sits, in metres: above the arm as it works, and still, so it reads while the arm swings (D142).
const ABOVE = 2.5;

const Notice: React.FunctionComponent = () => {
  return <group position={[0, ABOVE, 0]} ref={usePlace()} />;
};

export { Notice };
