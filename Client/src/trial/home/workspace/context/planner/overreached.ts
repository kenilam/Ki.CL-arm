import { grazes } from 'arm/trial/home/workspace/context/body';
import { solve } from 'arm/trial/home/workspace/context/kinematics';
import type { World } from 'arm/trial/home/workspace/context/spec';

import { REACH } from './constants';
import { surroundings } from './surroundings';
import { top } from './top';

const overreached = (state: World, id: string) => {
  const own = state.cases[id];
  const { cases: others } = surroundings(state, id);

  return [
    ...new Set(
      REACH.flatMap((up) => {
        return grazes(
          solve({ ...top(own), y: top(own).y + up }, 0, 0),
          others
        ).map(({ id: other }) => {
          return other;
        });
      })
    ),
  ];
};

export { overreached };
