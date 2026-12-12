import React from 'react';

import { Layout } from 'design/components';

import { Frames } from './frames';
import { Memory } from './memory';
import { Moving } from './moving';
import { Simulation } from './simulation';

// The performance readout in depth, in the tab's place while its button is pressed (D186).
const Stats: React.FunctionComponent = () => {
  return (
    <Layout gap='narrow'>
      <div>
        <Frames />
        <Simulation />
        <Memory />
        <Moving />
      </div>
    </Layout>
  );
};

export { Stats };
