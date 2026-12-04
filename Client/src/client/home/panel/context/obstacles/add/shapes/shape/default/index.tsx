import React from 'react';

import { DROP_TYPE, useHomeContext } from 'arm/client/home/context';

import {
  useShapeContext,
  Tile,
} from 'arm/client/home/panel/context/obstacles/add/shapes/shape/context';

// The tile dragged onto the floor; where it lands, the obstacle goes at the free place nearest the drop.
const Default: React.FunctionComponent = () => {
  const { fits, name, size } = useShapeContext();
  const { add, centreRef } = useHomeContext();

  return (
    <Tile
      draggable={fits}
      onClick={(event) => {
        event.preventDefault();

        add({
          at: centreRef.current,
          reveal: false,
          shape: name,
          size,
        });
      }}
      onDragStart={(event) => {
        event.dataTransfer.setData(
          DROP_TYPE,
          JSON.stringify({ shape: name, size })
        );
        event.dataTransfer.effectAllowed = 'copy';
      }}
    />
  );
};

export { Default };
