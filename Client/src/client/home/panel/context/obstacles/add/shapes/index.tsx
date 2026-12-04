import React from 'react';

import { List } from 'design/components';

import { SHAPES, type Shape as Name } from 'arm/client/home/context';

import { Shape } from './shape';

// The shapes to add, each a tile showing it at its preset size (D70).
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
