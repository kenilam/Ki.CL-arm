import React, { Suspense } from 'react';

import { useResponsive } from 'design/hooks';

// How the floor is set up, folding away: beside the floor where there's room for both, over it on a small screen.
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

const Panel: React.FunctionComponent = () => {
  const { isNarrow } = useResponsive();
  const Version = VERSIONS[String(isNarrow) as 'true' | 'false'];

  return (
    <Suspense fallback={null}>
      <Version />
    </Suspense>
  );
};

export { Panel };
