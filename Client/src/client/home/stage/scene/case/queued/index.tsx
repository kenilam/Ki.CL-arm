import React from 'react';

import { Case } from 'arm/client/home/stage/scene/case/case';
import { CaseProvider } from 'arm/client/home/stage/scene/case/context';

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
