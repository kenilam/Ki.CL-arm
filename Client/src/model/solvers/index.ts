import type { Point } from 'arm/protocol';

import type { Description } from 'arm/model/description';

import * as arm from './arm';
import * as numerical from './numerical';

type Target = { at: Point; facing: number };

type Asked = { description: Description; target: Target; seed?: number[] };

const SOLVERS: Record<string, (asked: Asked) => number[] | null> = {
  arm: arm.solve,
  numerical: numerical.solve,
};

const solve = (asked: Asked) => {
  const solver = SOLVERS[asked.description.solver];

  if (!solver) {
    throw new Error(
      `${asked.description.id} names the solver ${asked.description.solver}, which doesn't exist`
    );
  }

  return solver(asked);
};

export { solve };
export type { Asked, Target };
