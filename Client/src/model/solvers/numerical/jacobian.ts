import type { Asked } from 'arm/model/solvers';

import { measure } from './error';

const STEP = 1e-6;

// Central differences need only the chain itself, not each joint type's own derivative.
const columns = (asked: Omit<Asked, 'seed'> & { values: number[] }) => {
  return asked.values.map((_, index) => {
    const ahead = [...asked.values];
    const behind = [...asked.values];

    ahead[index] += STEP;
    behind[index] -= STEP;

    const forward = measure({ ...asked, values: ahead });
    const backward = measure({ ...asked, values: behind });

    return forward.map((value, row) => {
      return (backward[row] - value) / (2 * STEP);
    });
  });
};

const damped = ({
  jacobian,
  damping,
}: {
  jacobian: number[][];
  damping: number;
}) => {
  const rows = jacobian[0].length;

  return Array.from({ length: rows }, (_, row) => {
    return Array.from({ length: rows }, (__, column) => {
      const product = jacobian.reduce((sum, along) => {
        return sum + along[row] * along[column];
      }, 0);

      return product + (row === column ? damping ** 2 : 0);
    });
  });
};

export { columns, damped };
