import type { Reason } from 'arm/grid/refused';
import type { Cell, Hub, Line } from 'arm/hub/state';

import { rules } from './rules';

// A belt and its end arms that go at once can't leave a case behind, so nothing may ride the belt or be set aside for it, and its end arms may hold nothing; every other belt keeps its end.
const swappable = (
  hub: Hub,
  id: string,
  ends: string[],
  { cells, lines }: { cells: Cell[]; lines: Line[] }
): Reason | null => {
  const busy =
    !!hub.riders.get(id)?.length ||
    [...hub.stations.values()].some((one) => {
      return one.bound(id);
    }) ||
    ends.some((key) => {
      return !hub.stations.get(key)!.emptied();
    });

  return busy ? 'carrying' : rules(hub, cells, lines);
};

export { swappable };
