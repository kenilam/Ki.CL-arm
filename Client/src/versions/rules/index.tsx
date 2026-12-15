import React from 'react';

import { VersionsProvider } from 'arm/versions/context';
import { Versions } from 'arm/versions/versions';

const Rules: React.FunctionComponent<
  Omit<React.ComponentProps<typeof VersionsProvider>, 'children' | 'current'>
> = (props) => {
  return (
    <VersionsProvider {...props} current='rules'>
      <Versions />
    </VersionsProvider>
  );
};

export { Rules };
