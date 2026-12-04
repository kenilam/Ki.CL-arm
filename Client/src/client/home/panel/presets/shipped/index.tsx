import React from 'react';

import { List } from 'design/components';

import { useFloorContext } from 'arm/client/home/context';

import { Preset } from './preset';

const Shipped: React.FunctionComponent = () => {
  const { presets } = useFloorContext();

  return (
    <List gap='narrow'>
      {presets.map(({ id }) => {
        return <Preset id={id} key={id} />;
      })}
    </List>
  );
};

export { Shipped };
