import { grazes } from 'arm/model/body';
import { solve } from 'arm/model/kinematics';
import type { World } from 'arm/station/spec';
import { extent } from 'arm/station/world';

import { REACH } from './constants';
import { surroundings } from './surroundings';
import { top } from './top';

/** The cases the arm's links would reach through, coming down onto `id`. */
const overreached = (state: World, id: string) => {
  const own = state.cases[id];
  const others = surroundings(state, id).cases.map((one) => {
    return { id: one.id, ...extent(one) };
  });

  return [
    ...new Set(
      REACH.flatMap((up) => {
        const joints = solve({ ...top(own), y: top(own).y + up }, 0, own.yaw);

        if (!joints) {
          return [];
        }

        return grazes(joints, others).map(({ id: other }) => {
          return other;
        });
      })
    ),
  ];
};

export { overreached };
