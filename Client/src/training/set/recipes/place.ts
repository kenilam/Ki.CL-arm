import * as edits from 'arm/edits';
import * as rooms from 'arm/hub/room';
import type { Obstacle } from 'arm/protocol';

import { known } from './known';
import type { Recipe } from './types';

const place = ({
  made,
  box,
  at,
}: {
  made: Recipe;
  box: Obstacle;
  at: { x: number; z: number };
}): Recipe | null => {
  const floor = known(made);
  const spot = rooms.nearest(
    {
      ...edits.before(floor),
      bounds: rooms.bounds({
        lines: floor.lines,
        obstacles: floor.obstacles,
        stations: floor.stations,
      }),
    },
    box,
    at
  );

  if (!spot) {
    return null;
  }

  return {
    ...made,
    obstacles: [
      ...made.obstacles,
      {
        ...box,
        min: { ...box.min, x: spot.x + box.min.x, z: spot.z + box.min.z },
        max: { ...box.max, x: spot.x + box.max.x, z: spot.z + box.max.z },
      },
    ],
  };
};

export { place };
