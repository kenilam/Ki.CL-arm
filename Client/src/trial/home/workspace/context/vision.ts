import type { Solid } from './solid';

import { BUFFER, INCOMING, PALLET } from './layout';

const MARGIN = 0.15;

const VIEW = [...INCOMING, BUFFER.position].map(([x, , z]) => {
  return {
    x: [x - PALLET.size[0] / 2 - MARGIN, x + PALLET.size[0] / 2 + MARGIN],
    z: [z - PALLET.size[2] / 2 - MARGIN, z + PALLET.size[2] / 2 + MARGIN],
  };
});

/**
 * The obstacles the overhead 3D camera sees before the arm moves, as in the
 * cell the article describes: anything over or beside the pallets it works.
 * The arm starts out knowing these; its sensors find the rest on the way.
 */
const vision = (solids: Solid[]) => {
  return solids
    .filter(({ min, max }) => {
      return VIEW.some(({ x, z }) => {
        return min.x < x[1] && max.x > x[0] && min.z < z[1] && max.z > z[0];
      });
    })
    .map(({ id }) => {
      return id;
    });
};

export { vision };
