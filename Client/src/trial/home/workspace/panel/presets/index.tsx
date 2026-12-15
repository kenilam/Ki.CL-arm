import React from 'react';

import { List } from 'design/components';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { Preset } from './preset';
import { Unsaved } from './unsaved';

const Presets: React.FunctionComponent = () => {
  const { presets } = useWorkspaceContext();

  return (
    <>
      <List gap='narrow'>
        {presets.map(({ id }) => {
          return <Preset id={id} key={id} />;
        })}
      </List>

      <Unsaved />
    </>
  );
};

export { Presets };
