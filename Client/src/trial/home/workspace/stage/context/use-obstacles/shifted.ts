import type { Point, Solid } from 'arm/trial/home/workspace/context';

const shifted = ({ by, solid }: { by: Point; solid: Solid }) => {
  const shift = ({ x, y, z }: Point) => {
    return {
      x: x + by.x,
      y: y + by.y,
      z: z + by.z,
    };
  };

  return { id: solid.id, min: shift(solid.min), max: shift(solid.max) };
};

export { shifted };
