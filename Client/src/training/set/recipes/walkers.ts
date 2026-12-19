import { centre } from 'arm/grid/hex';
import { radius } from 'arm/walker';

import { place } from './place';
import { repeat } from './repeat';
import type { Step } from './types';

const walkers = ({ made, draw, settings }: Step) => {
  return repeat({
    made,
    count: draw.whole(settings.walkers.count),
    tries: settings.tries,
    edit: (current) => {
      const height = draw.between(settings.walkers.height);
      const half = radius({ height });

      return place({
        made: current,
        box: {
          id: draw.name('walker', current.obstacles.length),
          shape: 'walker',
          min: { x: -half, y: 0, z: -half },
          max: { x: half, y: height, z: half },
        },
        at: draw.around({
          at: centre(draw.pick(current.stations).hex),
          from: settings.walkers.from[0],
          to: settings.walkers.from[1],
        }),
      });
    },
  });
};

export { walkers };
