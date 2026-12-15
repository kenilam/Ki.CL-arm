import React from 'react';

// Context
import { useWorkspaceContext } from 'arm/trial/home/workspace/context';
import { StageProvider } from './context';

// Partials
import { Contents } from './contents';

const Stage: React.FunctionComponent = () => {
  const { run } = useWorkspaceContext();

  // Each run builds the stage and its cell again from the applied setup.
  return (
    <StageProvider key={run}>
      <Contents />
    </StageProvider>
  );
};

export { Stage };
