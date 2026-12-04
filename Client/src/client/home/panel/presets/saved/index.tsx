import React from 'react';

import { List } from 'design/components';

import { useFloorContext } from 'arm/client/home/context';

import { Preset } from './preset';

const Saved: React.FunctionComponent = () => {
  const { saved } = useFloorContext();

  return (
    <List gap='narrow'>
      {saved.presets.map(({ id }) => {
        return <Preset id={id} key={id} />;
      })}
    </List>
  );
};

export { Saved };
