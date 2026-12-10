import React from 'react';

import { List } from 'design/components';

import { SHAPES } from 'arm/client/home/shapes';
import type { Shape as Name } from 'arm/protocol';

import { Shape } from './shape';

const Shapes: React.FunctionComponent = () => {
  return (
    <List
      alignItems='start'
      autoFlow='column'
      frames='1fr--1fr--1fr--1fr'
      gap='narrow'
      justifyItems='center'
    >
      {(Object.keys(SHAPES) as Name[]).map((name) => {
        return <Shape key={name} name={name} />;
      })}
    </List>
  );
};

export { Shapes };
