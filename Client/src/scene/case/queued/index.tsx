import React from 'react';

import { Case } from 'arm/scene/case/case';
import { CaseProvider } from 'arm/scene/case/context';

const Queued: React.FunctionComponent<
  Omit<React.ComponentProps<typeof CaseProvider>, 'children' | 'highlight'>
> = (props) => {
  return (
    <CaseProvider {...props} highlight='queued'>
      <Case />
    </CaseProvider>
  );
};

export { Queued };
