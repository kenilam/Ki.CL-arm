import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { World } from 'arm/trial/home/workspace/context/spec';

const place = (state: World, id: string, at: Point, turned: boolean): World => {
  const own = state.cases[id];
  const [w, h, d] = own.size;

  return {
    ...state,
    cases: {
      ...state.cases,
      [id]: { ...own, at, size: turned ? [d, h, w] : [w, h, d] },
    },
  };
};

export { place };
