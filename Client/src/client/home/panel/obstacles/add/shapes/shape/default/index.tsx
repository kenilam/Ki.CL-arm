import React from 'react';

import { DROP_TYPE, useAdding, useFloorContext } from 'arm/client/home/context';

import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';
import { Tile } from 'arm/client/home/panel/obstacles/add/shapes/shape/tile';

// The tile dragged onto the floor; where it lands, the obstacle goes at the free place nearest the drop.
const Default: React.FunctionComponent = () => {
  const { fits, name, size } = useShapeContext();
  const { centreRef } = useFloorContext();
  const adding = useAdding();

  return (
    <Tile
      draggable={fits}
      onDragStart={(event) => {
        event.dataTransfer.setData(
          DROP_TYPE,
          JSON.stringify({ shape: name, size })
        );
        event.dataTransfer.effectAllowed = 'copy';
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          return;
        }

        event.preventDefault();

        adding({
          at: centreRef.current,
          reveal: false,
          shape: name,
          size,
        });
      }}
    />
  );
};

export { Default };
