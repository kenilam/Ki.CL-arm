import React from 'react';

import { Menu } from 'design/components';

import { TABS } from 'arm/client/home/context';
import { Remote } from 'arm/client/home/remote';

import { Play } from './play';
import { Stats } from './stats';
import { Tab } from './tab';
import { Toggle } from './toggle';

// The remote mode switch (D219), a button for each tab, then the log's (D134) and the performance readout's (D186), and the play button last while the panel covers the frame's corner (D174), all at the start of the row.
const Header: React.FunctionComponent = () => {
  return (
    <Menu
      alignItems='center'
      autoFlow='column'
      gap='narrow'
      justifyContent='start'
    >
      <Remote place='header' />
      {TABS.map((tab) => {
        return <Tab key={tab} tab={tab} />;
      })}
      <Toggle />
      <Stats />
      <Play />
    </Menu>
  );
};

export { Header };
