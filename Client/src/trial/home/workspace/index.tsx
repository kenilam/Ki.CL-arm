import React from 'react';

import { WorkspaceProvider } from './context';

import { Contents } from './contents';

const Workspace: React.FunctionComponent = () => {
  return (
    <WorkspaceProvider>
      <Contents />
    </WorkspaceProvider>
  );
};

export { Workspace };
