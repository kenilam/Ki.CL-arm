import * as physics from 'arm/physics';

import type { Saved, Station } from './station';

/** The station as data, for `restore` to make again on any thread: what it keeps, its planner's two worlds, and the step that started the plan it's working out (D190). */
const save = ({
  link,
  unlisten,
  scratch,
  trial,
  planning,
  ...rest
}: Station): Saved => {
  return {
    ...structuredClone(rest),
    scratch: physics.save(scratch),
    trial: physics.save(trial),
    planning: planning ? { by: planning.by } : null,
  };
};

export { save };
