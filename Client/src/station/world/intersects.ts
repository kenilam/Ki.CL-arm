import type { Extent } from 'arm/station/spec';

import { LEVEL } from './constants';

/** Whether two boxes overlap as solids, touching faces aside. */
const intersects = (a: Extent, b: Extent, slack = LEVEL) => {
  return (
    a.min.x < b.max.x - slack &&
    a.max.x > b.min.x + slack &&
    a.min.y < b.max.y - slack &&
    a.max.y > b.min.y + slack &&
    a.min.z < b.max.z - slack &&
    a.max.z > b.min.z + slack
  );
};

export { intersects };
