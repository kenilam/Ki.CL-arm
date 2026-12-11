import React, { Suspense } from 'react';

import { useResponsive } from 'design/hooks';

// Where the frame has room, a pill of the readout's figures; on a narrow screen, the readout's icon (D186).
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

const Stats: React.FunctionComponent = () => {
  const { isNarrow } = useResponsive();
  const Version = VERSIONS[String(isNarrow) as 'true' | 'false'];

  return (
    <Suspense fallback={null}>
      <Version />
    </Suspense>
  );
};

export { Stats };
