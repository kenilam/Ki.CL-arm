import { index, neighbour, type Side, SIDES } from 'arm/grid/hex';

import * as belt from 'arm/client/home/context/value/edits-context/apply/belt';
import { wanted } from 'arm/client/home/context/value/wanted';

import { obstructed } from './obstructed';
import type { Answered, Applied } from './types';

// A belt changed is a new one from the same first cell with a new pickup arm (D86, D102), swapped for the old one in one step that the hub takes whole or refuses (D116). It's checked first on the floor without the old one, by the rules and for what stands where it would run; only the hub knows what rides the old belt or is set aside for it.
const redraw = ({
  change: { arm, id, line },
  edit,
  floor,
  shape,
}: {
  change: { id: string; line: string; arm: string };
  edit: number;
  floor: Answered;
  shape: (old: { side: Side; length: number }) => {
    side: Side;
    length: number;
  };
}): Applied => {
  const before = wanted(floor.structure);
  const old = before.lines.find((one) => {
    return one.id === id;
  });

  if (!old) {
    return { reason: 'gone' };
  }

  const [start, next] = old.cells;
  const side = SIDES.find((one) => {
    return index(neighbour(start, one)) === index(next);
  })!;
  const rest = belt.without({ ...before, id, stations: floor.stations });
  const laid = belt.lay({
    belt: { ...shape({ side, length: old.cells.length }), start, line, arm },
    before: rest,
    floor: { ...floor, structure: { ...floor.structure, ...rest } },
    replacing: id,
  });

  if (laid.reason) {
    return { reason: laid.reason };
  }

  const drawn = { cell: laid.cells.at(-1)!, line: laid.lines.at(-1)! };
  const reason = obstructed({
    floor,
    laid,
    line: drawn.line,
    own: [drawn.cell],
  });

  if (reason) {
    return { reason };
  }

  return { message: { type: 'redraw', edit, id, ...drawn } };
};

export { redraw };
