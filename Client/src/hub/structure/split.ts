import type { Reason } from 'arm/grid/refused';
import * as lines from 'arm/hub/lines';
import type { Hub, Structure } from 'arm/hub/state';

import type { unit } from './unit';

// A unit moves only whole (D125): no arm of it ends a belt outside it, no arm outside it loads a belt of it.
const split = (
  floor: Structure & Pick<Hub, 'floor'>,
  { cells, lines: belts }: ReturnType<typeof unit>
): Reason | null => {
  const ours = (found: { id: string }) => {
    return belts.some(({ id }) => {
      return id === found.id;
    });
  };
  const ending = floor.floor.some((found) => {
    return (
      !ours(found) &&
      lines.last(floor, found).some(({ arm }) => {
        return cells.some((cell) => {
          return cell.arm === arm;
        });
      })
    );
  });

  if (ending) {
    return 'end_arm';
  }

  return floor.floor.some((found) => {
    return (
      ours(found) &&
      lines.loaders(floor, found).some(({ arm }) => {
        return !cells.some((cell) => {
          return cell.arm === arm;
        });
      })
    );
  })
    ? 'shared_belt'
    : null;
};

export { split };
