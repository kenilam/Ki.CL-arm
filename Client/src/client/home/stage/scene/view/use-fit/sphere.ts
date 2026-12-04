import * as hex from 'arm/grid/hex';

import type { useHomeContext } from 'arm/client/home/context';

type Props = Pick<ReturnType<typeof useHomeContext>, 'lines' | 'stations'>;

// The smallest circle about the floor's middle that holds, edge to edge, every station's cell and the cells at both ends of every belt.
const sphereOf = ({ lines, stations }: Props) => {
  const cells = [
    ...stations.map(({ hex: at }) => {
      return at;
    }),
    ...lines.flatMap(({ heading, origin, span }) => {
      return [0, span].map((along) => {
        return hex.at({
          x: origin.x + along * Math.cos(heading),
          z: origin.z + along * Math.sin(heading),
        });
      });
    }),
  ].map(hex.centre);

  if (cells.length === 0) {
    return null;
  }

  const middle = (axis: 'x' | 'z') => {
    const values = cells.map((cell) => {
      return cell[axis];
    });

    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  const centre = { x: middle('x'), z: middle('z') };

  return {
    centre,
    radius:
      Math.max(
        ...cells.map(({ x, z }) => {
          return Math.hypot(x - centre.x, z - centre.z);
        })
      ) + hex.RADIUS,
  };
};

export { sphereOf };
