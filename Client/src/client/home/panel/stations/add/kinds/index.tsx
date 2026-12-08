import React from 'react';

import { List } from 'design/components';

import { KINDS } from 'arm/client/home/kinds';

import { Kind } from './kind';

const Kinds: React.FunctionComponent = () => {
  return (
    <List
      alignItems='start'
      autoFlow='column'
      frames='1fr--1fr--1fr'
      gap='narrow'
      justifyItems='center'
    >
      {KINDS.map((kind) => {
        return <Kind key={kind} kind={kind} />;
      })}
    </List>
  );
};

export { Kinds };
