import { at as cellAt, centre, type Hex } from 'arm/grid/hex';

// How many cells out from the one under the point are tried.
const RINGS = 4;

// The cells round a point on the floor, nearest first.
const near = ({ at }: { at: { x: number; z: number } }) => {
  const middle = cellAt(at);
  const distance = (hex: Hex) => {
    const { x, z } = centre(hex);

    return Math.hypot(x - at.x, z - at.z);
  };

  return Array.from({ length: RINGS * 2 + 1 }, (_, q) => {
    return Array.from({ length: RINGS * 2 + 1 }, (__, r) => {
      return { q: middle.q + q - RINGS, r: middle.r + r - RINGS };
    });
  })
    .flat()
    .filter(({ q, r }) => {
      const dq = q - middle.q;
      const dr = r - middle.r;

      return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)) <= RINGS;
    })
    .sort((a, b) => {
      return distance(a) - distance(b);
    });
};

export { near };
