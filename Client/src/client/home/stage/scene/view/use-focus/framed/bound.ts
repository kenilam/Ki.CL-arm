import type { Box, Point } from 'arm/protocol';

// One box on the floor's axes round the points.
const bound = ({ id, points }: { id: string; points: Point[] }): Box => {
  const end = (pick: (...values: number[]) => number) => {
    const along = (axis: 'x' | 'y' | 'z') => {
      return pick(
        ...points.map((point) => {
          return point[axis];
        })
      );
    };

    return { x: along('x'), y: along('y'), z: along('z') };
  };

  return { id, min: end(Math.min), max: end(Math.max) };
};

export { bound };
