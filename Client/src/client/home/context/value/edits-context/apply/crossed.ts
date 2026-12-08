import { index } from 'arm/grid/hex';
import type { Landed } from 'arm/hub/structure';

import { joined } from './joined';
import { obstructed } from './obstructed';
import type { Answered, Reason } from './types';

// What a moved unit's belts would run into, or which arms they would pass (D116, D125).
const crossed = ({
  floor,
  landed: { after, cells, laid, lines },
}: {
  floor: Answered;
  landed: Landed;
}): Reason | null => {
  const arms = cells.map(({ arm }) => {
    return arm;
  });
  const own = after.cells.filter(({ arm }) => {
    return arms.includes(arm);
  });
  const others = floor.targets.filter(({ at }) => {
    return !cells.some(({ hex }) => {
      return index(hex) === index(at.parent);
    });
  });

  return after.lines
    .filter(({ id }) => {
      return lines.some((line) => {
        return line.id === id;
      });
    })
    .reduce<Reason | null>((found, line) => {
      return (
        found ??
        obstructed({
          floor: { ...floor, targets: others },
          laid: after,
          line,
          own,
        }) ??
        joined({ arms, laid, line, stations: floor.stations })
      );
    }, null);
};

export { crossed };
