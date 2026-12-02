import type { Point } from 'arm/protocol';

import type { Description } from 'arm/model/description';
import { arm } from 'arm/model/solvers/arm';
import { numerical } from 'arm/model/solvers/numerical';

type Target = { at: Point; facing: number };

type Solver = (
  description: Description,
  target: Target,
  seed?: number[]
) => number[] | null;

const SOLVERS: Record<string, Solver> = { arm, numerical };

const solve: Solver = (description, target, seed) => {
  const solver = SOLVERS[description.solver];

  if (!solver) {
    throw new Error(
      `${description.id} names the solver ${description.solver}, which doesn't exist`
    );
  }

  return solver(description, target, seed);
};

export { solve };
export type { Solver, Target };
