import type { Box } from 'arm/protocol';
import * as hex from 'arm/grid/hex';
import type { Line } from 'arm/grid/layout';

import { MARGIN } from './constants';
import { enclose } from './enclose';
import type { Bounds } from './types';

type Props = {
  stations: { hex: hex.Hex }[];
  lines: Line[];
  obstacles: Box[];
};

const bounds = ({ lines, obstacles, stations }: Props): Bounds => {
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
  const reach = hex.RADIUS + MARGIN;
  const outlines = obstacles.map(enclose);
  const edge = (axis: 'x' | 'z') => {
    return {
      min: Math.min(
        ...cells.map((cell) => {
          return cell[axis] - reach;
        }),
        ...outlines.map((outline) => {
          return outline.min[axis];
        })
      ),
      max: Math.max(
        ...cells.map((cell) => {
          return cell[axis] + reach;
        }),
        ...outlines.map((outline) => {
          return outline.max[axis];
        })
      ),
    };
  };
  const [x, z] = [edge('x'), edge('z')];

  return { min: { x: x.min, z: z.min }, max: { x: x.max, z: z.max } };
};

export { bounds };
