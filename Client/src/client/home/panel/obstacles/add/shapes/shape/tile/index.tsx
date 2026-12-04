import React, { Suspense } from 'react';

import { useResponsive } from 'design/hooks';

// A wide screen drags the shape onto the floor beside the panel; a small one, where the panel fills the screen, taps and confirms.
const VERSIONS = {
  true: React.lazy(async () => {
    const { Narrow } = await import('./narrow');

    return { default: Narrow };
  }),
  false: React.lazy(async () => {
    const { Default } = await import('./default');

    return { default: Default };
  }),
};

const Tile: React.FunctionComponent = () => {
  const { isNarrow } = useResponsive();
  const Version = VERSIONS[String(isNarrow) as 'true' | 'false'];

  return (
    <Suspense fallback={null}>
      <Version />
    </Suspense>
  );
};

export { Tile };
