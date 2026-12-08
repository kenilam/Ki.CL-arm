import React from 'react';

import { List, ListItem } from 'design/components';

import { useStationContext } from 'arm/client/home/panel/stations/station/context';

import { Thumbnail } from 'arm/client/home/panel/stations/thumbnail';

import { Leaving } from 'arm/client/home/panel/stations/leaving';

const Summary: React.FunctionComponent = () => {
  const { leaving, name } = useStationContext();

  return (
    <List
      alignItems='center'
      autoFlow='column'
      frames='max-content--auto--max-content'
      gap='narrow'
    >
      <ListItem>
        <Thumbnail subject={{ kind: 'arm' }} />
      </ListItem>
      <ListItem>{name}</ListItem>
      {leaving ? (
        <ListItem>
          <Leaving />
        </ListItem>
      ) : null}
    </List>
  );
};

export { Summary };
