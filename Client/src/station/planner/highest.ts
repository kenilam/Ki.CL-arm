import { cases, extent } from 'arm/station/world';
import type { World } from 'arm/station/spec';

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
