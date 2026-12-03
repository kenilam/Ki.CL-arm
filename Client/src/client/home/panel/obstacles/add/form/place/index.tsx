import React from 'react';

import { useResponsive } from 'design/hooks';

import { Default } from './default';
import { Narrow } from './narrow';

// Placing the shape: dragged onto the floor beside the panel, or on a small screen, where the panel fills it, a button that asks first.
const Place: React.FunctionComponent = () => {
  const { isNarrow } = useResponsive();

  return isNarrow ? <Narrow /> : <Default />;
};

export { Place };
