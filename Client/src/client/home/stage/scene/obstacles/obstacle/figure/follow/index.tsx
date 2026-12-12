import React from 'react';

import { useFollow } from './use-follow';

// Draws nothing: while it's mounted, the view follows the walker.
const Follow: React.FunctionComponent = () => {
  useFollow();

  return null;
};

export { Follow };
