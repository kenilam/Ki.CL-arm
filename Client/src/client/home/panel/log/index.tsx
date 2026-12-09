import React from 'react';

import { Layout } from 'design/components';

import { Current } from './current';
import { Past } from './past';

// The playing run's lines, then each past run folded below them (D143).
const Log: React.FunctionComponent = () => {
  return (
    <Layout gap='normal'>
      <div>
        <Current />
        <Past />
      </div>
    </Layout>
  );
};

export { Log };
