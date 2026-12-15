import React from 'react';

import { Menu } from 'design/components';

import { Log } from './log';
import { Switch } from './switch';

const Tabs: React.FunctionComponent = () => {
  return (
    <Menu
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content'
      gap='narrow'
    >
      <Switch />
      <Log />
    </Menu>
  );
};

export { Tabs };
