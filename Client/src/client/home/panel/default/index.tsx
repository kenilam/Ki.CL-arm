import React from 'react';

import { Sheet } from 'design/components';

import { useSheet } from 'arm/client/home/panel/use-sheet';

// Beside the floor, with room for both, so it starts open.
const Default: React.FunctionComponent = () => {
  return <Sheet {...useSheet()} defaultOpen />;
};

export { Default };
