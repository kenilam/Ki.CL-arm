import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';

import { blocked } from './blocked';
import type { Landed } from './landing';

// No arm of a unit leaves behind a belt it has cases bound for, or lands on an obstacle (D121, D125); its own belts' cases are the change's check.
const movable = (
  hub: Hub,
  { cells, hexes, lines: belts }: Landed
): Reason | null => {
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

  return [
    ...ours.map((one) => {
      return { hex: hexes.get(index(one.hex))!, joints: one.snapshot().joints };
    }),
    ...belts.flatMap(({ cells: along }) => {
      return along.map((hex) => {
        return { hex: hexes.get(index(hex))!, joints: null };
      });
    }),
  ].some((place) => {
    return blocked(hub, place);
  })
    ? 'blocked'
    : null;
};

export { movable };
