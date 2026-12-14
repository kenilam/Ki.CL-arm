import { type Hex, index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import { before } from './before';
import { shifted } from './shifted';
import type { Known } from './types';

// What the floor a moved unit lands on refuses, checked as the hub checks it, the unit's pallets where they land: a station that stays clashing with its next layout (D162, D168), then anything the unit would put in an obstacle, its cases and arms as posed carried with it (D166).
const unitLaidOut = ({
  floor,
  landed,
}: {
  floor: Known;
  landed: Pick<structures.Landed, 'cells' | 'hexes' | 'laid'>;
}) => {
  const ours = (hex: Hex) => {
    return landed.cells.some((one) => {
      return index(one.hex) === index(hex);
    });
  };

  const targets = [
    ...floor.targets.filter(({ at }) => {
      return !ours(at.parent);
    }),
    ...structures.carry({
      hexes: landed.hexes,
      own: floor.targets.filter(({ at }) => {
        return ours(at.parent);
      }),
    }),
  ];

  return shifted({ floor: { ...floor, targets }, laid: landed.laid })
    ? 'slot_taken'
    : structures.blocking(before(floor), { laid: landed.laid, targets });
};

export { unitLaidOut };
