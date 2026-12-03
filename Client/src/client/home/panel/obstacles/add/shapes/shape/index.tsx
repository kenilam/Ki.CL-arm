import React, { Suspense } from 'react';

import { ListItem } from 'design/components';
import { useResponsive } from 'design/hooks';

import type { Shape as Name } from 'arm/client/home/context';

import { ShapeProvider } from './context';
import { Label } from './label';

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

// One shape to add, at its preset size, with its name under it.
const Shape: React.FunctionComponent<{ name: Name }> = ({ name }) => {
  const { isNarrow } = useResponsive();
  const Version = VERSIONS[String(isNarrow) as 'true' | 'false'];

  return (
    <ListItem>
      <ShapeProvider name={name}>
        <Suspense fallback={null}>
          <Version />
        </Suspense>
        <Label />
      </ShapeProvider>
    </ListItem>
  );
};

export { Shape };
