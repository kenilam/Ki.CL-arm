import { centre } from 'arm/grid/hex';

import { repeat } from './repeat';
import { structure } from './structure';
import type { Step } from './types';

const ORIGIN = { x: 0, z: 0 };

const arms = ({ made, draw, settings }: Step) => {
  return repeat({
    made,
    count: draw.whole(settings.arms.count),
    tries: settings.tries,
    edit: (current) => {
      const at = current.stations.length
        ? draw.around({
            at: centre(draw.pick(current.stations).hex),
            from: 0,
            to: settings.arms.within,
          })
        : ORIGIN;

      return structure({
        made: current,
        change: {
          type: 'add-station',
          at,
          arm: draw.name('arm', current.stations.length),
        },
      });
    },
  });
};

export { arms };
