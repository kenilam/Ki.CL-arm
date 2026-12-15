import type { Surroundings } from 'arm/trial/home/workspace/context/motion';
import type { World } from 'arm/trial/home/workspace/context/spec';
import { cases, extent } from 'arm/trial/home/workspace/context/world';

const surroundings = (state: World, except: string): Surroundings => {
  return {
    cases: cases(state)
      .filter(({ id }) => {
        return id !== except;
      })
      .map((one) => {
        return { id: one.id, ...extent(one) };
      }),
    obstacles: state.obstacles,
  };
};

export { surroundings };
