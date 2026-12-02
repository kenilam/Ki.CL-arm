import type { Waypoint } from 'arm/station/spec';

import { swing } from './swing';
import { turning } from './turning';
import type { Asked, Found } from './types';

/** The way found, as waypoints after `from`: up, the swing's own points thinned, and down. */
const waypoints = (
  { to, facing }: Pick<Asked, 'to' | 'facing'>,
  { up, over, way, tuck }: Found
): Waypoint[] => {
  // Every tenth of the swing's points keeps its shape round the base.
  const bends = swing(up, over, up.y, way, tuck).filter((_, index, all) => {
    return index > 0 && (index % 10 === 0 || index === all.length - 1);
  });

  return [
    { target: up, facing: facing[0], ease: 'leave' },
    ...bends.map((target, index): Waypoint => {
      return {
        target,
        facing: turning(facing, (index + 1) / bends.length),
        ease: 'swing',
      };
    }),
    { target: to, facing: facing[1], ease: 'arrive' },
  ];
};

export { waypoints };
