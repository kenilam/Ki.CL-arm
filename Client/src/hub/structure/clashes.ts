import type { Reason } from 'arm/grid/refused';
import type { Hub } from 'arm/hub/state';

import type { proposed } from './proposed';

const clashes = (
  hub: Hub,
  { layouts }: Pick<ReturnType<typeof proposed>, 'layouts'>
): Reason | null => {
  for (const [key, one] of hub.stations) {
    const [side] = one.clash(layouts.get(key)!);

    if (side !== undefined) {
      return 'slot_taken';
    }
  }

  return null;
};

export { clashes };
