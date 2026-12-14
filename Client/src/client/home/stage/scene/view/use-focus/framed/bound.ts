import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

// One box on the floor's axes round turned boxes.
const bound = ({ id, turned }: { id: string; turned: Box[] }): Box => {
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

  return { id, min: end('min', Math.min), max: end('max', Math.max) };
};

export { bound };
