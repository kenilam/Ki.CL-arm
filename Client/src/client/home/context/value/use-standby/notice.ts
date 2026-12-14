import type { Machine } from 'arm/hub';
import * as cap from 'arm/hub/cap';

import type { useLayoutContext } from 'arm/client/home/context/value/layout-context';
import { numbers } from 'arm/client/home/context/value/named';

import { CONTEXTS } from './constants';
import { reason } from './reason';

type Floor = Pick<ReturnType<typeof useLayoutContext>, 'lines'> &
  Parameters<typeof numbers>[0];

// Why units stand by, with how many units or the slow arm's name as the floor stands now (D213, D223).
const notice = ({
  machines,
  standing,
  ...floor
}: { machines: Machine[]; standing: Set<string> } & Floor) => {
  const found = reason({
    machines,
    standing,
    units: cap.units({ cells: floor.structure.cells, floor: floor.lines }),
  });

  if (!found) {
    return null;
  }

  if (found.kind === 'cores') {
    return { kind: found.kind, values: { count: found.count } };
  }

  const named = numbers(floor).arm(found.arm);

  return named
    ? {
        kind: found.kind,
        values: { context: CONTEXTS[named.key], number: named.number },
      }
    : null;
};

export { notice };
