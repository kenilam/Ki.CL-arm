import * as edits from 'arm/edits';
import { SIDES } from 'arm/grid/hex';

import { known } from './known';
import { repeat } from './repeat';
import { structure } from './structure';
import type { Step } from './types';

const belts = ({ made, draw, settings }: Step) => {
  return repeat({
    made,
    count: draw.whole(settings.belts.count),
    tries: settings.tries,
    edit: (current) => {
      return structure({
        made: current,
        change: {
          type: 'add-belt',
          start: draw.pick(edits.starts(known(current))),
          side: draw.pick(SIDES),
          length: draw.whole(settings.belts.length),
          line: draw.name('belt', current.belts.length),
          arm: draw.name('arm', current.stations.length),
        },
      });
    },
  });
};

export { belts };
