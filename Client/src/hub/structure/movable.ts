import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import * as targets from 'arm/hub/targets';

import type { Landed } from './landing';

// No arm of a unit leaves behind a belt it has cases bound for, or takes a working pallet with it (D164); its own belts' cases, and what it would put in an obstacle (D121, D125, D166), are the change's check.
const movable = (hub: Hub, { cells, lines: belts }: Landed): Reason | null => {
  const ours = cells.map(({ hex }) => {
    return hub.stations.get(index(hex))!;
  });
  const carrying = ours.some((one) => {
    return hub.floor.some(({ id }) => {
      return (
        one.bound(id) &&
        !belts.some((line) => {
          return line.id === id;
        })
      );
    });
  });

  if (carrying) {
    return 'carrying';
  }

  if (
    [...hub.targets.values()].some((target) => {
      return (
        targets.working(target) &&
        cells.some(({ hex }) => {
          return index(hex) === index(target.at.parent);
        })
      );
    })
  ) {
    return 'working';
  }

  return null;
};

export { movable };
