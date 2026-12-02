import * as joints from 'arm/model/description/joints';
import type { Asked } from 'arm/model/solvers';

import { measure } from './error';
import * as jacobian from './jacobian';
import * as linear from './linear';

const ROUNDS = 200;
const CLOSE = 1e-7;

const step = ({
  values,
  residual,
  damping,
  ...asked
}: Omit<Asked, 'seed'> & {
  values: number[];
  residual: number[];
  damping: number;
}) => {
  const columns = jacobian.columns({ ...asked, values });
  const solved = linear.solve({
    matrix: jacobian.damped({ jacobian: columns, damping }),
    vector: residual,
  });

  return joints.clamp({
    description: asked.description,
    values: values.map((value, index) => {
      return (
        value +
        columns[index].reduce((sum, entry, row) => {
          return sum + entry * solved[row];
        }, 0)
      );
    }),
  });
};

const descend = ({
  seed,
  ...asked
}: Omit<Asked, 'seed'> & { seed: number[] }) => {
  let values = joints.clamp({ description: asked.description, values: seed });
  let residual = measure({ ...asked, values });
  let damping = 0.1;

  for (let round = 0; round < ROUNDS; round++) {
    if (linear.size(residual) < CLOSE) {
      return values;
    }

    const next = step({ ...asked, values, residual, damping });
    const after = measure({ ...asked, values: next });

    if (linear.size(after) < linear.size(residual)) {
      [values, residual, damping] = [next, after, Math.max(1e-4, damping / 3)];
    } else {
      damping *= 4;
    }
  }

  return null;
};

export { descend };
