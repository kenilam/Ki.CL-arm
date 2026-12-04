import React from 'react';

import { List } from 'design/components';

import { PRESETS } from 'arm/client/home/context';

import { Preset } from './preset';

const Shipped: React.FunctionComponent = () => {
  return (
    <List gap='narrow'>
      {PRESETS.map(({ id }) => {
        return <Preset id={id} key={id} />;
      })}
    </List>
  );
};

export { Shipped };
