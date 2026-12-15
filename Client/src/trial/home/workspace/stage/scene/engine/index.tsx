import React from 'react';

import { EngineProvider } from './context';

import { Cases } from './cases';
import { Runner } from './runner';

const Engine: React.FunctionComponent = () => {
  return (
    <EngineProvider>
      <Cases />
      <Runner />
    </EngineProvider>
  );
};

export { Engine };
