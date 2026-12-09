import type { Reason } from 'arm/grid/refused';
import * as room from 'arm/hub/room';

import type { proposed } from './proposed';

// Whether the stations and belts laid out as `laid`, with the pallets as `targets`, put anything in an obstacle (D166).
const blocking = (
  before: room.Floor,
  {
    laid,
    targets,
  }: {
    laid: Pick<ReturnType<typeof proposed>, 'cells' | 'floor' | 'layouts'>;
    targets: room.Floor['targets'];
  }
): Reason | null => {
  return room.overlapped(
    before,
    room.rebuilt(before, {
      cells: laid.cells,
      layouts: laid.layouts,
      lines: laid.floor,
      targets,
    })
  )
    ? 'blocked'
    : null;
};

export { blocking };
