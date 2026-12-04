import React from 'react';

import { Sheet } from 'design/components';
import { useResponsive } from 'design/hooks';

import { useSheet } from './use-sheet';

// Beside the floor where there's room for both, so it starts open; over the whole floor on a small screen, so it starts closed and opens from its button. Keyed so crossing the breakpoint starts it again in that state.
const Panel: React.FunctionComponent = () => {
  const { isNarrow } = useResponsive();

  return (
    <Sheet {...useSheet()} defaultOpen={!isNarrow} key={String(isNarrow)} />
  );
};

export { Panel };
