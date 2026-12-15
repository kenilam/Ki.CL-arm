import React from 'react';

import { VersionsProvider } from 'arm/versions/context';
import { Versions } from 'arm/versions/versions';

const Trial: React.FunctionComponent<
  Omit<React.ComponentProps<typeof VersionsProvider>, 'children' | 'current'>
> = (props) => {
  return (
    <VersionsProvider {...props} current='trial'>
      <Versions />
    </VersionsProvider>
  );
};

export { Trial };
