import React from 'react';

import * as Drawn from 'arm/scene';

import { useHomeContext } from 'arm/client/home/context';

import { DRAG } from 'arm/client/home/stage/scene/constants';

const Ground: React.FunctionComponent = () => {
  const { bounds, select } = useHomeContext();

  return (
    <group
      onClick={(event) => {
        // A click on the bare floor lets go of the selected obstacle; a drag that turned the view doesn't.
        if (event.delta <= DRAG) {
          select(null);
        }
      }}
    >
      <Drawn.GroundProvider bounds={bounds}>
        <Drawn.Ground />
      </Drawn.GroundProvider>
    </group>
  );
};

export { Ground };
