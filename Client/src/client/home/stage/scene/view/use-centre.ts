import { useMemo } from 'react';

import * as hex from 'arm/grid/hex';

import { useFloorContext } from 'arm/client/home/context';

// Framed on the stations of what's playing: an arm added or moved later doesn't move the view.
const useCentre = () => {
  const { setup } = useFloorContext();
  const stations = setup?.preset.stations;

  return useMemo(() => {
    const points = (stations ?? []).map(({ hex: at }) => {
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
  }, [stations]);
};

export { useCentre };
