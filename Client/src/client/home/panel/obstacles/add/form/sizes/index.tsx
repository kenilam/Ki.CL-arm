import React from 'react';

import { List, ListItem } from 'design/components';

import { Size } from './size';

const DIMENSIONS = ['width', 'height', 'depth'] as const;

const Sizes: React.FunctionComponent = () => {
  return (
    <ListItem>
      <List autoFlow='column' frames='1fr--1fr--1fr' gap='narrow'>
        {DIMENSIONS.map((dimension) => {
          return <Size dimension={dimension} key={dimension} />;
        })}
      </List>
    </ListItem>
  );
};

export { Sizes };
