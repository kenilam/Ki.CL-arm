import type { Cell, Line } from 'arm/hub';
import * as structures from 'arm/hub/structure';

import { before } from './before';
import { shifted } from './shifted';
import type { Known } from './types';

// What the floor a change to the stations and belts lays out refuses, checked as the hub checks it once the rules pass: a station that stays clashing with its next layout (D162, D168), then what would stand in an obstacle (D166).
const laidOut = ({
  cells,
  floor,
  lines,
}: {
  cells: Cell[];
  floor: Pick<
    Known,
    'arms' | 'lines' | 'obstacles' | 'stations' | 'structure' | 'targets'
  >;
  lines: Line[];
}) => {
  const laid = structures.proposed(
    structures.next(floor.structure, cells, lines)
  );

  return shifted({ floor, laid })
    ? 'slot_taken'
    : structures.blocking(before(floor), { laid, targets: floor.targets });
};

export { laidOut };
