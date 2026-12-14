import * as physics from 'arm/physics';

import type { Saved, Station } from './station';

/** The station `save` gave, made again on this thread on `link`, with no plan under way: the station that makes it starts that again (D190). A copy's, which has no worlds, isn't made again yet (D204). */
const restore = ({
  saved: { scratch, trial, planning, ...rest },
  link,
}: {
  saved: Saved;
  link: Station['link'];
}): Station => {
  if (!scratch || !trial) {
    throw new Error(
      "A copy has no worlds to make the station's planner again from"
    );
  }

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
