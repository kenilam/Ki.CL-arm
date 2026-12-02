import type { Point } from 'arm/protocol';

import type { Description, Vector } from 'arm/model/description';

type Matrix = number[];

const IDENTITY: Matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

const multiply = (a: Matrix, b: Matrix): Matrix => {
  return IDENTITY.map((_, index) => {
    const row = Math.floor(index / 4);
    const column = index % 4;

    return [0, 1, 2, 3].reduce((sum, k) => {
      return sum + a[row * 4 + k] * b[k * 4 + column];
    }, 0);
  });
};

const translate = ([x, y, z]: Vector): Matrix => {
  return [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1];
};

const rotate = ([x, y, z]: Vector, angle: number): Matrix => {
  const length = Math.hypot(x, y, z);
  const [u, v, w] = [x / length, y / length, z / length];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;

  return [
    t * u * u + c,
    t * u * v - s * w,
    t * u * w + s * v,
    0,
    t * u * v + s * w,
    t * v * v + c,
    t * v * w - s * u,
    0,
    t * u * w - s * v,
    t * v * w + s * u,
    t * w * w + c,
    0,
    0,
    0,
    0,
    1,
  ];
};

const orient = ([roll, pitch, yaw]: Vector): Matrix => {
  return multiply(
    rotate([0, 0, 1], yaw),
    multiply(rotate([0, 1, 0], pitch), rotate([1, 0, 0], roll))
  );
};

const frames = (description: Description, values: number[]) => {
  const placed: Record<string, Matrix> = {};
  const root = description.links
    .map(({ name }) => {
      return name;
    })
    .find((link) => {
      return !description.joints.some(({ child }) => {
        return child === link;
      });
    });

  if (!root) {
    throw new Error(`${description.id} has no root link`);
  }

  placed[root] = IDENTITY;

  const angles = new Map(
    description.joints
      .filter(({ type }) => {
        return type !== 'fixed';
      })
      .map(({ name }, index) => {
        return [name, values[index] ?? 0];
      })
  );
  const pending = [...description.joints];

  while (pending.length) {
    const next = pending.findIndex(({ parent }) => {
      return parent in placed;
    });

    if (next < 0) {
      throw new Error(
        `${description.id} has a joint whose parent isn't reached from ${root}`
      );
    }

    const [{ parent, child, origin, axis, name }] = pending.splice(next, 1);
    const fixed = multiply(
      multiply(placed[parent], translate(origin.xyz)),
      orient(origin.rpy)
    );

    placed[child] = multiply(fixed, rotate(axis, angles.get(name) ?? 0));
  }

  return placed;
};

const apply = (matrix: Matrix, [x, y, z]: Vector): Vector => {
  return [0, 1, 2].map((row) => {
    return (
      matrix[row * 4] * x +
      matrix[row * 4 + 1] * y +
      matrix[row * 4 + 2] * z +
      matrix[row * 4 + 3]
    );
  }) as Vector;
};

const toArm = ([x, y, z]: Vector): Point => {
  return { x: y, y: z, z: x };
};

const pad = (description: Description, values: number[]): Point => {
  const { link, xyz } = description.tool;

  return toArm(apply(frames(description, values)[link], xyz));
};

export { apply, frames, multiply, orient, pad, toArm, translate };
export type { Matrix };
