import { index } from 'arm/grid/hex';
import type { Inbound } from 'arm/hub';
import * as structures from 'arm/hub/structure';
import * as targets from 'arm/hub/targets';

import type { Applied, Known } from './types';
import { unitAt } from './unit-at';

// An arm or a belt moved with its whole unit, checked before the hub takes it (D121, D125); a working pallet in it keeps it where it is (D164).
const relocate = ({
  change,
  edit,
  floor,
}: {
  change: Omit<Extract<Inbound, { type: 'relocate' }>, 'edit'>;
  edit: number;
  floor: Known;
}): Applied => {
  const { cells } = structures.unit(
    { ...floor.structure, floor: floor.lines },
    change
  );
  const working = floor.targets.some((target) => {
    return (
      targets.working(target) &&
      cells.some(({ hex }) => {
        return index(hex) === index(target.at.parent);
      })
    );
  });

  if (working) {
    return { reason: 'working' };
  }

  const found = unitAt({ ...change, floor });

  return 'reason' in found
    ? { reason: found.reason }
    : { message: { ...change, edit } };
};

export { relocate };
