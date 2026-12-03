import React from 'react';

import { DROP_TYPE } from 'arm/client/home/context';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';
import { Tile } from 'arm/client/home/panel/obstacles/add/shapes/shape/tile';

// The tile dragged onto the floor; where it lands, the obstacle goes at the free place nearest the drop.
const Default: React.FunctionComponent = () => {
  const { fits, name, size } = useShapeContext();

  return (
    <Tile
      draggable={fits}
      onDragStart={(event) => {

        console.log(event.currentTarget);
        event.dataTransfer.setData(
          DROP_TYPE,
          JSON.stringify({ shape: name, size })
        );
        event.dataTransfer.effectAllowed = 'copy';
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          console.log('not enter')
          return;
        }

        event.preventDefault();

        console.log(event.currentTarget);

        event.currentTarget.setAttribute(
          'data-transfer',
          JSON.stringify({ shape: name, size })
        );
      }}
    />
  );
};

export { Default };
