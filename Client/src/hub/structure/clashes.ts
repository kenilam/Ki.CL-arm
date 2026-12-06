import type { Layout } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

const clashes = (hub: Hub, layouts: Map<string, Layout>) => {
  for (const [key, one] of hub.stations) {
    const [side] = one.clash(layouts.get(key)!);

    if (side !== undefined) {
      return `something stands on slot ${side} of ${key}`;
    }
  }

  return null;
};

export { clashes };
