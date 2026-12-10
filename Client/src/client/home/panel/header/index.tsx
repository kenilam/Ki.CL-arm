import React from 'react';

import { Menu } from 'design/components';

import { Play } from './play';
import { Switch } from './switch';
import { Toggle } from './toggle';

// As on production, the log's button sits beside the tabs (D134), with the play button before it while the panel covers the frame's corner (D174).
const Header: React.FunctionComponent = () => {
  return (
    <Menu
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content--max-content'
      gap='narrow'
    >
      <Switch />
      <Play />
      <Toggle />
    </Menu>
  );
};

export { Header };
