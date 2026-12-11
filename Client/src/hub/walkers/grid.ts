import * as place from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

import type { sight } from './sight';

/** The floor's squares as the walkers find their way on them, built again only once what stands on it, its belts, its size or the units standing by change. */
const grid = (hub: Hub, seen: ReturnType<typeof sight>) => {
  const stamp = JSON.stringify([
    place.solids(seen.room, ''),
    seen.room.lines,
    seen.room.bounds,
    [...seen.closed],
  ]);

  if (hub.grid?.stamp !== stamp) {
    hub.grid = { stamp, built: walker.build(seen) };
  }

  return hub.grid.built;
};

export { grid };
