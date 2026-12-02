import * as joints from 'arm/model/description/joints';
import type { Asked } from 'arm/model/solvers';

import { descend } from './descend';

const solve = ({ seed, ...asked }: Asked) => {
  const { description } = asked;
  const starts = [
    ...(seed ? [seed] : []),
    joints.middle({ description }),
    ...joints.sample({ description, count: 12 }),
  ];

  for (const start of starts) {
    const found = descend({ ...asked, seed: start });

    if (found && joints.within({ description, values: found })) {
      return found;
    }
  }

  return null;
};

export { solve };
