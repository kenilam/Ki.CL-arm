import { swing } from './swing';
import { turning } from './turning';
import type { Asked, Found, Waypoint } from './types';

const waypoints = (
  { to, facing }: Pick<Asked, 'to' | 'facing'>,
  { up, over, way, tuck }: Found
): Waypoint[] => {
  // The swing's own points, thinned: every tenth keeps its shape round the base.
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
