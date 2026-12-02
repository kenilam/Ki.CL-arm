import { movable, within, type Description } from 'arm/model/description';
import { apply, frames } from 'arm/model/description/forward';
import { sample } from 'arm/model/description/sample';
import type { Solver, Target } from 'arm/model/solvers';

const STEP = 1e-6;
const ROUNDS = 200;
const CLOSE = 1e-7;

const direction = (matrix: number[], [x, y, z]: number[]) => {
  return [0, 1, 2].map((row) => {
    return (
      matrix[row * 4] * x + matrix[row * 4 + 1] * y + matrix[row * 4 + 2] * z
    );
  });
};

const error = (
  description: Description,
  { at, facing }: Target,
  values: number[]
) => {
  const { link, xyz, normal, across, symmetry } = description.tool;
  const frame = frames(description, values)[link];
  const [x, y, z] = apply(frame, xyz);
  const [nx, ny] = direction(frame, normal);
  const [ax, ay] = direction(frame, across);
  const period = (2 * Math.PI) / symmetry;
  const turn = -Math.atan2(ax, ay) - facing;

  return [
    at.z - x,
    at.x - y,
    at.y - z,
    nx,
    ny,
    turn - period * Math.round(turn / period),
  ];
};

const size = (vector: number[]) => {
  return Math.hypot(...vector);
};

const gauss = (matrix: number[][], vector: number[]) => {
  const rows = matrix.map((row, index) => {
    return [...row, vector[index]];
  });
  const count = rows.length;

  for (let column = 0; column < count; column++) {
    const pivot = rows.slice(column).reduce((best, row, index) => {
      return Math.abs(row[column]) > Math.abs(rows[best][column])
        ? column + index
        : best;
    }, column);

    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];

    for (let row = column + 1; row < count; row++) {
      const factor = rows[row][column] / rows[column][column];

      for (let k = column; k <= count; k++) {
        rows[row][k] -= factor * rows[column][k];
      }
    }
  }

  const result: number[] = Array.from({ length: count }, () => {
    return 0;
  });

  for (let row = count - 1; row >= 0; row--) {
    let sum = rows[row][count];

    for (let k = row + 1; k < count; k++) {
      sum -= rows[row][k] * result[k];
    }

    result[row] = sum / rows[row][row];
  }

  return result;
};

const clamp = (description: Description, values: number[]) => {
  return movable(description).map(({ limit }, index) => {
    return Math.min(
      limit?.upper ?? Infinity,
      Math.max(limit?.lower ?? -Infinity, values[index])
    );
  });
};

const descend = (description: Description, target: Target, seed: number[]) => {
  let values = clamp(description, seed);
  let residual = error(description, target, values);
  let damping = 0.1;

  for (let round = 0; round < ROUNDS; round++) {
    if (size(residual) < CLOSE) {
      return values;
    }

    const columns = values.map((_, index) => {
      const ahead = [...values];
      const behind = [...values];

      ahead[index] += STEP;
      behind[index] -= STEP;

      const forward = error(description, target, ahead);
      const backward = error(description, target, behind);

      return forward.map((value, row) => {
        return (backward[row] - value) / (2 * STEP);
      });
    });
    const square = residual.map((_, row) => {
      return residual.map((__, column) => {
        return (
          columns.reduce((sum, jacobian) => {
            return sum + jacobian[row] * jacobian[column];
          }, 0) + (row === column ? damping ** 2 : 0)
        );
      });
    });
    const solved = gauss(square, residual);
    const change = columns.map((jacobian) => {
      return jacobian.reduce((sum, value, row) => {
        return sum + value * solved[row];
      }, 0);
    });

    const next = clamp(
      description,
      values.map((value, index) => {
        return value + change[index];
      })
    );
    const after = error(description, target, next);

    if (size(after) < size(residual)) {
      values = next;
      residual = after;
      damping = Math.max(1e-4, damping / 3);
    } else {
      damping *= 4;
    }
  }

  return null;
};

const numerical: Solver = (description, target, seed) => {
  const middle = movable(description).map(({ limit }) => {
    return ((limit?.lower ?? 0) + (limit?.upper ?? 0)) / 2;
  });

  for (const start of [seed, middle, ...sample(description, 12)]) {
    if (!start) {
      continue;
    }

    const found = descend(description, target, start);

    if (found && within(description, found)) {
      return found;
    }
  }

  return null;
};

export { error, numerical };
