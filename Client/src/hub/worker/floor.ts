import type { Floor } from 'arm/hub/floor';

import { build } from './build';
import type { Session } from './types';

/** A whole floor at once: the hub built from it, its obstacles, each cell loaded, its pallets and capacities. */
const floor = (session: Session, given: Floor, link?: string) => {
  build(session, given.cells, given.lines, link, given.obstacles);
  // Before the stations load, so each starts knowing what stands in its cell.
  session.hub?.block(given.obstacles ?? [], false);
  given.cells.forEach(({ hex }) => {
    return session.hub?.load(hex);
  });
  given.pallets.forEach((target) => {
    return session.hub?.place(target);
  });
  Object.entries(given.capacities ?? {}).forEach(([arm, capacity]) => {
    return session.hub?.configure(arm, capacity);
  });
};

export { floor };
