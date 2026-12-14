import * as physics from 'arm/physics';

import type { Saved, Station } from './station';

/** The station as data, for `restore` to make again on any thread: what it keeps, its planner's two worlds, left out of a copy (D204), and the step that started the plan it's working out (D190). */
const save = ({
  station: { link, unlisten, scratch, trial, planning, ...rest },
  worlds,
}: {
  station: Station;
  worlds: boolean;
}): Saved => {
  return {
    ...structuredClone(rest),
    scratch: worlds ? physics.save(scratch) : null,
    trial: worlds ? physics.save(trial) : null,
    planning: planning ? { by: planning.by } : null,
  };
};

export { save };
