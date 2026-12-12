import * as place from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

import type { sight } from './sight';

/** The floor's squares as walkers of `height` find their way on them, built again only once what stands on it, its belts, its size or the units standing by change. A taller walker is wider, so each height has its own (D188). */
const grid = (hub: Hub, seen: ReturnType<typeof sight>, height: number) => {
  const stamp = JSON.stringify([
    place.solids(seen.room, ''),
    seen.room.lines,
    seen.room.bounds,
    [...seen.closed],
  ]);

  if (hub.grid?.stamp !== stamp) {
    hub.grid = { stamp, built: new Map() };
  }

  const built = hub.grid.built.get(height) ?? walker.build({ ...seen, height });

  hub.grid.built.set(height, built);

  return built;
};

export { grid };
