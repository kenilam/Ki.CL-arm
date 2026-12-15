import type { World } from 'arm/trial/home/workspace/context/spec';
import { cases, extent } from 'arm/trial/home/workspace/context/world';

const highest = (state: World, except: string) => {
  return Math.max(
    0,
    ...cases(state)
      .filter(({ id }) => {
        return id !== except;
      })
      .map((one) => {
        return extent(one).max.y;
      })
  );
};

export { highest };
