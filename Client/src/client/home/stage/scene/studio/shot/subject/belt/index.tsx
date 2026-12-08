import React from 'react';

import { centre, type Hex, neighbour } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import * as Drawn from 'arm/client/home/stage/scene/belt';

import { Arm } from 'arm/client/home/stage/scene/studio/shot/subject/arm';

const ACROSS = 1;

// A belt `length` cells long from the cell at the origin, run on to its pickup arm in the last one, as the hub lays it. It runs out through the side that crosses the picture's view, so its length shows.
const Belt: React.FunctionComponent<{ length: number }> = ({ length }) => {
  const cells = Array.from({ length: length - 1 }).reduce<Hex[]>(
    (along) => {
      return [...along, neighbour(along[along.length - 1], ACROSS)];
    },
    [{ q: 0, r: 0 }]
  );
  const last = cells[cells.length - 1];
  const at = centre(last);

  return (
    <>
      <Drawn.BeltProvider
        line={layout.extended(layout.line('picture', cells), [last])}
      >
        <Drawn.Belt />
      </Drawn.BeltProvider>
      <group position={[at.x, 0, at.z]}>
        <Arm />
      </group>
    </>
  );
};

export { Belt };
