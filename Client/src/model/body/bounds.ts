import type { Point } from 'arm/protocol';

/** The box round spheres at `spans`, grown by `margin` on every side. */
const bounds = (spans: { point: Point; radius: number }[], margin: number) => {
  const low = (axis: 'x' | 'y' | 'z') => {
    return (
      Math.min(
        ...spans.map(({ point, radius }) => {
          return point[axis] - radius;
        })
      ) - margin
    );
  };
  const high = (axis: 'x' | 'y' | 'z') => {
    return (
      Math.max(
        ...spans.map(({ point, radius }) => {
          return point[axis] + radius;
        })
      ) + margin
    );
  };

  return {
    min: { x: low('x'), y: low('y'), z: low('z') },
    max: { x: high('x'), y: high('y'), z: high('z') },
  };
};

export { bounds };
