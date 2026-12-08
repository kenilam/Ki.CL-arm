import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { corners } from './corners';

// One box on the floor's axes round turned boxes, and how far their farthest corner lies from its middle.
const bound = ({ id, turned }: { id: string; turned: Box[] }) => {
  const boxes = turned.map(place.enclose);
  const end = (side: 'min' | 'max', pick: (...values: number[]) => number) => {
    const along = (axis: 'x' | 'y' | 'z') => {
      return pick(
        ...boxes.map((box) => {
          return box[side][axis];
        })
      );
    };

    return { x: along('x'), y: along('y'), z: along('z') };
  };
  const box: Box = { id, min: end('min', Math.min), max: end('max', Math.max) };
  const middle = {
    x: (box.min.x + box.max.x) / 2,
    y: (box.min.y + box.max.y) / 2,
    z: (box.min.z + box.max.z) / 2,
  };
  const radius = Math.max(
    ...turned.flatMap(corners).map(({ x, y, z }) => {
      return Math.hypot(x - middle.x, y - middle.y, z - middle.z);
    })
  );

  return { box, radius };
};

export { bound };
