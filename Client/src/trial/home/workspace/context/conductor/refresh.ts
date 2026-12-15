import { order } from 'arm/trial/home/workspace/context/planner';

import type { Conductor } from './state';

const refresh = ({ state }: Conductor) => {
  const current = state.job;
  const asking = [...(current ? [current.target] : []), ...state.targets];

  state.clearing = new Set(
    asking.flatMap((target) => {
      return state.world.cases[target]
        ? order(state.world, target).filter((id) => {
            return id !== target;
          })
        : [];
    })
  );
};

export { refresh };
