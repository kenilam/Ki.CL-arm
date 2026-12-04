import React from 'react';

import { List } from 'design/components';

import { Arms } from './arms';
import { Obstacles } from './obstacles';
import { Pallets } from './pallets';

const Summary: React.FunctionComponent = () => {
  return (
    <List
      alignItems='center'
      autoFlow='column'
      gap='narrower'
      justifyContent='start'
    >
      <Arms />
      <Pallets />
      <Obstacles />
    </List>
  );
};

export { Summary };
