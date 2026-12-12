import * as physics from 'arm/physics';

import type { Saved, Station } from './station';

/** The station `save` gave, made again on this thread on `link`, with no plan under way: the station that makes it starts that again (D190). */
const restore = ({
  saved: { scratch, trial, planning, ...rest },
  link,
}: {
  saved: Saved;
  link: Station['link'];
}): Station => {
  return {
    ...rest,
    link,
    unlisten: () => {},
    scratch: physics.restore(scratch),
    trial: physics.restore(trial),
    planning: null,
  };
};

export { restore };
