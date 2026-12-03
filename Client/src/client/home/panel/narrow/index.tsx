import React from 'react';

import { Sheet } from 'design/components';

import { useSheet } from 'arm/client/home/panel/use-sheet';

// Over the whole floor on a small screen, so it starts closed and opens from its button.
const Narrow: React.FunctionComponent = () => {
  return <Sheet {...useSheet()} />;
};

export { Narrow };
