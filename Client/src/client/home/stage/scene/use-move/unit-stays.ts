import { type Hex, index } from 'arm/grid/hex';
import type * as structures from 'arm/hub/structure';

import { pile } from 'arm/client/home/context';

import type { Stays } from 'arm/client/home/stage/context';

import type { Pressed } from './types';

// What keeps a unit where it is, and where it says so (D164): a working pallet in it, over its pile; a case queued on an arm's buffer, over that arm; cases riding its belts, over the arm pressed, or a pressed belt's end arm.
const unitStays = ({
  cells,
  floor,
  id,
  kind,
  riders,
  unit,
}: Pressed & {
  kind: 'arm' | 'belt';
  unit: ReturnType<typeof structures.unit>;
}): Stays | null => {
  const at = (hex: Hex | undefined) => {
    return unit.cells.find((one) => {
      return !!hex && index(one.hex) === index(hex);
    });
  };
  const end = unit.lines
    .find((line) => {
      return line.id === id;
    })
    ?.cells.at(-1);
  const said = kind === 'arm' ? id : at(end)?.arm;
  const ridden = unit.lines.some((line) => {
    return (riders.get(line.id)?.riders.length ?? 0) > 0;
  });

  return (
    [
      ...floor.targets.map((target) => {
        const why = at(target.at.parent) ? pile.locked(target) : null;

        return why ? { id: target.id, why } : null;
      }),
      ...unit.cells.map(({ arm }) => {
        return cells.get(arm)?.buffered.length
          ? { id: arm, why: 'queued' as const }
          : null;
      }),
      ridden && said ? { id: said, why: 'carrying' as const } : null,
    ].find(Boolean) ?? null
  );
};

export { unitStays };
