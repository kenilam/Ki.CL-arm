import React from 'react';

import { Layout, ListItem } from 'design/components';

import { usePalletContext } from 'arm/client/home/panel/stations/station/card/pallets/pallet/context';

import { Leaving } from 'arm/client/home/panel/stations/station/card/leaving';

import { Count } from 'arm/client/home/panel/stations/station/card/pallets/pallet/count';
import { Remove } from 'arm/client/home/panel/stations/station/card/pallets/pallet/remove';

const Row: React.FunctionComponent = () => {
  const { leaving, name } = usePalletContext();

  return (
    <Layout
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content--max-content'
      gap='narrower'
    >
      <ListItem>
        <span>{name}</span>
        <Count />
        {leaving ? <Leaving /> : <Remove />}
      </ListItem>
    </Layout>
  );
};

export { Row };
