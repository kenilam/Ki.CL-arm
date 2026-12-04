import React from 'react';

import { Case } from 'arm/client/home/stage/scene/case/case';
import { CaseProvider } from 'arm/client/home/stage/scene/case/context';

const None: React.FunctionComponent<
  Omit<React.ComponentProps<typeof CaseProvider>, 'children' | 'highlight'>
> = (props) => {
  return (
    <CaseProvider {...props} highlight='none'>
      <Case />
    </CaseProvider>
  );
};

export { None };
