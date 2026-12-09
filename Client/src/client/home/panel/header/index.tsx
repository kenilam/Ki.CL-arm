import React from 'react';

import { Menu } from 'design/components';

import { Switch } from './switch';
import { Toggle } from './toggle';

// As on production, the log's button sits beside the tabs (D134).
const Header: React.FunctionComponent = () => {
  return (
    <Menu
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content'
      gap='narrow'
    >
      <Switch />
      <Toggle />
    </Menu>
  );
};

export { Header };
