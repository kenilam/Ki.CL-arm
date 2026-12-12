import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';
import { body } from 'arm/walker/body';
import * as grids from 'arm/walker/grid';
import { crossed } from 'arm/walker/search';
import type { Tick } from 'arm/walker/types';

import { away } from './away';
import { samples } from './samples';
import { stretch } from './stretch';

/** The square it stands in doesn't count, so something set down beside it can't hold it there. */
const ahead = ({ walker, sight, grid }: Omit<Tick, 'dt'>) => {
  const corners = stretch(walker);
  const here = grids.cell({ grid, at: walker.at });
  const standing = corners.slice(1).some((to, index) => {
    return crossed({ grid, from: corners[index], to }).some((cell) => {
      if (cell === here) {
        return false;
      }

      return (
        cell < 0 ||
        !!grid.standing[cell] ||
        (!walker.leaving && !!grid.closed[cell])
      );
    });
  });
  const moving = samples(corners).flatMap((at): Box[] => {
    const own = body({ ...walker, at });
    // A walker it's moving away from isn't in its way, so two inside each other step apart.
    const others = sight.walkers.filter((other) => {
      return (
        place.collide(own, other) && !away({ from: walker.at, to: at, other })
      );
    });

    return place.posed(sight.room, own).length ? [own, ...others] : others;
  });

  return { standing, moving };
};

export { ahead };
