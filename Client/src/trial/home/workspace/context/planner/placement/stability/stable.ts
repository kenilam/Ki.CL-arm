import type { Extent, World } from 'arm/trial/home/workspace/context/spec';
import { cases, extent } from 'arm/trial/home/workspace/context/world';

import { standing } from './standing';

const stable = (state: World, box: Extent, except?: string) => {
  return standing(
    box,
    cases(state)
      .filter(({ id }) => {
        return id !== except;
      })
      .map(extent)
  );
};

export { stable };
