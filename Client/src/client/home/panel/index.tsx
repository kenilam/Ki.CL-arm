import React from 'react';

import { Sheet } from 'design/components';

import { useSheet } from './use-sheet';

const Panel: React.FunctionComponent = () => {
  return <Sheet {...useSheet()} />;
};

export { Panel };
