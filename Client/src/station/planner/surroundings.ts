import type { Surroundings } from 'arm/station/motion';
import { cases, extent } from 'arm/station/world';
import type { World } from 'arm/station/spec';

/** What the arm keeps clear of, the case `except` aside: the obstacles and every other case. */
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
