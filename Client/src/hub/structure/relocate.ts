import type { Reason } from 'arm/grid/refused';
import type { Hub } from 'arm/hub/state';

import { landing } from './landing';
import { movable } from './movable';
import { shift } from './shift';

// An arm or a belt moved with its whole unit in one step, taken whole or refused (D121, D125).
const relocate = (
  hub: Hub,
  change: Parameters<typeof landing>[1]
): Reason | null => {
  const found = landing(hub, change);

  if ('reason' in found) {
    return found.reason;
  }

  return movable(hub, found) ?? shift(hub, found);
};

export { relocate };
