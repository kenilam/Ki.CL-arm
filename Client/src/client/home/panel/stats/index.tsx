import React from 'react';

import { Layout } from 'design/components';

import { Arms } from './arms';
import { Frames } from './frames';
import { Memory } from './memory';
import { Simulation } from './simulation';

// The performance readout in depth, in the tab's place while its button is pressed (D186).
const Stats: React.FunctionComponent = () => {
  return (
    <Layout gap='narrow'>
      <div>
        <Frames />
        <Simulation />
        <Memory />
        <Arms />
      </div>
    </Layout>
  );
};

export { Stats };
