import { index } from 'arm/grid/hex';
import type { Hub, Structure } from 'arm/hub/state';

import { MEMBERS } from './members';

// The cells and belts that move together (D125); nothing on its way off.
const unit = (
  floor: Structure & Pick<Hub, 'floor'>,
  { kind, id }: { kind: keyof typeof MEMBERS; id: string }
) => {
  const { arms, belts } = MEMBERS[kind](floor, id);

  return {
    cells: floor.cells.filter(({ arm, hex }) => {
      return arms.includes(arm) && !floor.leaving.cells.has(index(hex));
    }),
    lines: floor.lines.filter((line) => {
      return belts.includes(line.id);
    }),
  };
};

export { unit };
