import { useState } from 'react';

import * as hex from 'arm/grid/hex';

import { useFloorContext } from 'arm/client/home/context';

// Framed once, on the cells the floor started with: an arm added or moved later doesn't move the view.
const useCentre = () => {
  const { setup } = useFloorContext();
  const [centre] = useState(() => {
    const points = setup.cells.map(({ hex: at }) => {
      return hex.centre(at);
    });
    const sum = (axis: 'x' | 'z') => {
      return points.reduce((total, point) => {
        return total + point[axis];
      }, 0);
    };

    return {
      x: sum('x') / Math.max(1, points.length),
      z: sum('z') / Math.max(1, points.length),
    };
  });

  return centre;
};

export { useCentre };
