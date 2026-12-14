import * as physics from 'arm/physics';

import { scratch } from './scratch';
import type { Saved, Station } from './station';
import { trial } from './trial';

/** What stands round an arm before it's told. */
const NOTHING = { obstacles: [], pallets: [], belts: [], cases: [] };

/**
 * The station `save` gave, made again on this thread on `link`, with no
 * plan under way: the station that makes it starts that again (D190). A
 * copy's has no worlds, so its planner's start empty, with nothing told,
 * for the station to build them all from its record (D204, D208).
 */
const restore = ({
  saved: { scratch: tried, trial: held, planning, ...rest },
  link,
}: {
  saved: Saved;
  link: Station['link'];
}): Station => {
  const kept = { ...rest, link, unlisten: () => {}, planning: null };

  if (!tried || !held) {
    return {
      ...kept,
      told: '',
      steady: '',
      scratch: scratch({ solids: NOTHING, from: null }),
      trial: trial({ solids: NOTHING, from: null }),
    };
  }

  return {
    ...kept,
    scratch: physics.restore(tried),
    trial: physics.restore(held),
  };
};

export { restore };
