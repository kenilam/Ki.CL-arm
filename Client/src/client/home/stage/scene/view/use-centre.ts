import { useMemo } from 'react';

import { useParams } from 'design/router';

import * as hex from 'arm/grid/hex';

import { useFloorContext } from 'arm/client/home/context';

const useCentre = () => {
  const { id } = useParams();
  const { draft, preset } = useFloorContext();
  const stations = (id ? preset : draft.value?.preset)?.stations;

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
