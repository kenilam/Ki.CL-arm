import { type Belt, onBelt } from 'arm/grid/layout';
import type { Case, Spot } from 'arm/station/spec';

import { lengthways } from './lengthways';

/** Places along a belt, best first, each with the case's long side along it. */
const drops = (belt: Belt, one: Case): Spot[] => {
  return belt.drops.map((distance) => {
    return {
      at: { ...onBelt(belt, distance), y: belt.height + one.size[1] / 2 },
      facing: lengthways(one, belt),
      buries: [],
    };
  });
};

export { drops };
