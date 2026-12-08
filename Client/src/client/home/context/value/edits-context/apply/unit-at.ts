import * as lines from 'arm/hub/lines';
import * as structures from 'arm/hub/structure';

import { brought } from './brought';
import { covered } from './covered';
import { crossed } from './crossed';
import type { Answered, Reason } from './types';

// Where an arm's or a belt's unit would stand with its anchor on `to`, or why it can't (D93, D125).
const unitAt = ({
  floor,
  ...change
}: Parameters<typeof structures.landing>[1] & { floor: Answered }):
  | { reason: Reason }
  | {
      cells: structures.Landed['after']['cells'];
      drawn: structures.Landed['laid']['floor'];
    } => {
  const landed = structures.landing(
    { ...floor.structure, floor: floor.lines },
    change
  );

  if ('reason' in landed) {
    return landed;
  }

  const { after, laid } = landed;
  const cells = after.cells.filter(({ arm }) => {
    return landed.cells.some((one) => {
      return one.arm === arm;
    });
  });
  const working = ({ arm }: (typeof cells)[number]) => {
    return laid.floor.filter((line) => {
      return (
        !laid.leaving.lines.has(line.id) &&
        lines.worked(laid, line).some((one) => {
          return one.arm === arm;
        })
      );
    });
  };

  if (
    cells.some(({ hex }) => {
      return covered({ hex, obstacles: floor.obstacles });
    })
  ) {
    return { reason: 'blocked' };
  }

  if (
    cells.some((cell) => {
      return working(cell).length > 1;
    })
  ) {
    return { reason: 'no_cell' };
  }

  if (!brought({ floor, landed })) {
    return { reason: 'slot_taken' };
  }

  const reason = crossed({ floor, landed });

  return reason
    ? { reason }
    : {
        cells,
        drawn: laid.floor.filter(({ id }) => {
          return landed.lines.some((line) => {
            return line.id === id;
          });
        }),
      };
};

export { unitAt };
