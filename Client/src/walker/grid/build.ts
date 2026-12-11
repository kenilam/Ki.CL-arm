import * as place from 'arm/hub/room';
import { CELL } from 'arm/walker/constants';
import type { Grid, Sight } from 'arm/walker/types';

import { belts } from './belts';
import { edges } from './edges';
import { mark } from './mark';
import { standby } from './standby';

/** The arms' links move, so a walker meets them on its way, not here. */
const build = ({
  room,
  closed,
  height,
}: Pick<Sight, 'room' | 'closed'> & Pick<Grid, 'height'>): Grid => {
  const { min, max } = room.bounds;
  const columns = Math.max(1, Math.ceil((max.x - min.x) / CELL));
  const rows = Math.max(1, Math.ceil((max.z - min.z) / CELL));
  const grid = {
    height,
    origin: min,
    columns,
    rows,
    standing: new Uint8Array(columns * rows),
    closed: new Uint8Array(columns * rows),
  };

  mark({ grid, into: grid.standing, boxes: place.solids(room, '') });
  belts({ grid, into: grid.standing, lines: room.lines });
  edges({ grid, max });
  standby({ grid, closed });

  return grid;
};

export { build };
