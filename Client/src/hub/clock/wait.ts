import * as cap from 'arm/hub/cap';
import type { Hub } from 'arm/hub/state';

/** Picks the units that run this tick: the floor's units as they stand, under the cap, nearest where the view rests, or the floor's middle until the page says (D187). */
const wait = (hub: Hub) => {
  const { min, max } = hub.bounds;

  hub.waiting = cap.pick({
    units: cap.units(hub),
    cap: hub.cap,
    at: hub.view ?? { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 },
  });
};

export { wait };
