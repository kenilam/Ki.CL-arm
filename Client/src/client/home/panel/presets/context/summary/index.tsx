import React from 'react';

import { List } from 'design/components';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { Arms } from './arms';
import { Obstacles } from './obstacles';
import { Pallets } from './pallets';

const Summary: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  return (
    <List alignItems='center' autoFlow='column' gap='narrower'>
      <Arms id={id} />
      <Pallets id={id} />
      <Obstacles id={id} />
    </List>
  );
};

export { Summary };
