import React from 'react';

import { ListItem } from 'design/components';

import type { Kind as Name } from 'arm/client/home/kinds';

import { KindProvider } from './context';
import { Label } from './label';
import { Tile } from './tile';

const Kind: React.FunctionComponent<{ kind: Name }> = ({ kind }) => {
  return (
    <ListItem>
      <KindProvider kind={kind}>
        <Tile />
        <Label />
      </KindProvider>
    </ListItem>
  );
};

export { Kind };
