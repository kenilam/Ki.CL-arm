import React from 'react';

import { List, ListItem } from 'design/components';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

import { Dimension } from './dimension';
import { dimensionsOf } from './dimensions';

const Size: React.FunctionComponent = () => {
  const dimensions = dimensionsOf(useObstacleContext());

  if (!dimensions.length) {
    return null;
  }

  return (
    <ListItem>
      <List autoFlow='column' gap='narrower' justifyContent='start'>
        {dimensions.map((dimension) => {
          return <Dimension dimension={dimension} key={dimension} />;
        })}
      </List>
    </ListItem>
  );
};

export { Size };
