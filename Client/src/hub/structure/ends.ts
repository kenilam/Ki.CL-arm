import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import type { Line as Geometry } from 'arm/grid/layout';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';

import type { proposed } from './proposed';

const ends = (
  current: Pick<Hub, 'cells' | 'floor'>,
  after: ReturnType<typeof proposed>
): Reason | null => {
  const ending = (on: Pick<Hub, 'cells'>, found: Geometry) => {
    return lines
      .last(on, found)
      .map(({ hex }) => {
        return index(hex);
      })
      .sort()
      .join(' ');
  };

  for (const found of after.floor) {
    const stays = !after.leaving.lines.has(found.id);
    const leaving = lines.last(after, found).find(({ hex }) => {
      return stays && after.leaving.cells.has(index(hex));
    });
    const was = current.floor.find(({ id }) => {
      return id === found.id;
    });

    if (leaving) {
      return 'end_arm';
    }

    if (was && ending(current, was) !== ending(after, found)) {
      return 'end_fixed';
    }
  }

  return null;
};

export { ends };
