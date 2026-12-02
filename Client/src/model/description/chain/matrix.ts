import type { Vector } from 'arm/model/description';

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

const rotate = ({ axis, angle }: { axis: Vector; angle: number }): Matrix => {
  const length = Math.hypot(...axis);
  const [u, v, w] = axis.map((value) => {
    return value / length;
  });
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const t = 1 - c;

  return [
    [t * u * u + c, t * u * v - s * w, t * u * w + s * v, 0],
    [t * u * v + s * w, t * v * v + c, t * v * w - s * u, 0],
    [t * u * w - s * v, t * v * w + s * u, t * w * w + c, 0],
    [0, 0, 0, 1],
  ].flat();
};

const orient = ([roll, pitch, yaw]: Vector): Matrix => {
  return multiply(
    rotate({ axis: [0, 0, 1], angle: yaw }),
    multiply(
      rotate({ axis: [0, 1, 0], angle: pitch }),
      rotate({ axis: [1, 0, 0], angle: roll })
    )
  );
};

const place = (origin: { xyz: Vector; rpy: Vector }): Matrix => {
  return multiply(translate(origin.xyz), orient(origin.rpy));
};

const apply = ({ matrix, point }: { matrix: Matrix; point: Vector }) => {
  return [0, 1, 2].map((row) => {
    return (
      matrix[row * 4] * point[0] +
      matrix[row * 4 + 1] * point[1] +
      matrix[row * 4 + 2] * point[2] +
      matrix[row * 4 + 3]
    );
  }) as Vector;
};

const turn = ({ matrix, direction }: { matrix: Matrix; direction: Vector }) => {
  return [0, 1, 2].map((row) => {
    return (
      matrix[row * 4] * direction[0] +
      matrix[row * 4 + 1] * direction[1] +
      matrix[row * 4 + 2] * direction[2]
    );
  }) as Vector;
};

export { IDENTITY, apply, multiply, place, rotate, turn };
export type { Matrix };
