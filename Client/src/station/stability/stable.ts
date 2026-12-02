import type { Layout } from 'arm/grid/layout';
import { cases, extent } from 'arm/station/world';
import type { Extent, World } from 'arm/station/spec';

import { standing } from './standing';

/**
 * Whether a case with box `box` would stand safely, the case `except` aside:
 * on a pallet's boards, or three quarters on the cases under it with its
 * centre over them; no higher than the limit; and not a tower, for how
 * narrow the block of cases it stands in is.
 */
const stable = (layout: Layout, state: World, box: Extent, except?: string) => {
  return standing(
    layout,
    box,
    cases(state)
      .filter(({ id }) => {
        return id !== except;
      })
      .map(extent)
  );
};

export { stable };
