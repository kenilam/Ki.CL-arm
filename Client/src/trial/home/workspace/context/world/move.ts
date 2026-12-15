import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { World } from 'arm/trial/home/workspace/context/spec';

const move = (state: World, id: string, at: Point): World => {
  return {
    ...state,
    cases: { ...state.cases, [id]: { ...state.cases[id], at } },
  };
};

export { move };
