import type { Hub } from 'arm/hub/state';

import type { proposed } from './proposed';

const clashes = (
  hub: Hub,
  { layouts }: Pick<ReturnType<typeof proposed>, 'layouts'>
) => {
  for (const [key, one] of hub.stations) {
    const [side] = one.clash(layouts.get(key)!);

    if (side !== undefined) {
      return `something stands on slot ${side} of ${key}`;
    }
  }

  return null;
};

export { clashes };
