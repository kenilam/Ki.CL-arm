import React from 'react';

import { Menu } from 'design/components';

import { useParams } from 'design/router';

import { useHomeContext } from 'arm/client/home/context';

import { Search } from './search';
import { Switch } from './switch';
import { Toggle } from './toggle';

// As on production, the log's button sits beside the tabs, and the log's search below them while it shows (D134). Another preset drops the search (D138), so it starts its field again.
const Header: React.FunctionComponent = () => {
  const { id } = useParams();
  const { logging } = useHomeContext();

  return (
    <>
      <Menu
        alignItems='center'
        autoFlow='column'
        frames='auto--max-content'
        gap='narrow'
      >
        <Switch />
        <Toggle />
      </Menu>
      {logging ? <Search key={id} /> : null}
    </>
  );
};

export { Header };
