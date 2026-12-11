import type { Hub } from 'arm/hub/state';

import { rank } from './rank';
import { units } from './units';

/** The floor's units as they stand, nearest where the view rests first, or the floor's middle until the page says (D187). */
const order = (hub: Pick<Hub, 'cells' | 'floor' | 'view' | 'bounds'>) => {
  const { min, max } = hub.bounds;

  return rank({
    units: units(hub),
    at: hub.view ?? { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 },
  });
};

export { order };
