import React from 'react';

import { Layout } from 'design/components';

import { Remove } from 'arm/client/home/panel/stations/station/card/remove';

const Footer: React.FunctionComponent = () => {
  return (
    <Layout
      alignItems='center'
      display='flex'
      gap='narrower'
      justifyContent='end'
    >
      <footer>
        <Remove />
      </footer>
    </Layout>
  );
};

export { Footer };
