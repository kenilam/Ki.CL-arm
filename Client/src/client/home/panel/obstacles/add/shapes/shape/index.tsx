import React from 'react';

import { ListItem } from 'design/components';

import type { Shape as Name } from 'arm/client/home/context';

import { ShapeProvider } from './context';
import { Label } from './label';
import { Tile } from './tile';

const Shape: React.FunctionComponent<{ name: Name }> = ({ name }) => {
  return (
    <ListItem>
      <ShapeProvider name={name}>
        <Tile />
        <Label />
      </ShapeProvider>
    </ListItem>
  );
};

export { Shape };
