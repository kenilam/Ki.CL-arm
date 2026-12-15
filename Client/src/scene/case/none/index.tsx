import React from 'react';

import { Case } from 'arm/scene/case/case';
import { CaseProvider } from 'arm/scene/case/context';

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
