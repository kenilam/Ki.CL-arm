import type { Cell, Line, Target } from 'arm/hub';
import * as lines from 'arm/hub/lines';
import * as stations from 'arm/hub/stations';
import type { Obstacle } from 'arm/protocol';

import type { Arms, Known } from './types';

const known = ({
  cells,
  lines: given = [],
  targets = [],
  obstacles = [],
  arms = new Map(),
}: {
  cells: Cell[];
  lines?: Line[];
  targets?: Target[];
  obstacles?: Obstacle[];
  arms?: Arms;
}): Known => {
  const leaving = { cells: new Set<string>(), lines: new Set<string>() };
  const laid = lines.floor({ cells, lines: given });

  return {
    lines: laid,
    stations: cells.map(({ arm, hex }) => {
      return {
        arm,
        hex,
        layout: stations.layoutOf({ cells, floor: laid, leaving }, hex),
      };
    }),
    structure: { cells, lines: given, leaving },
    targets,
    obstacles,
    arms,
  };
};

export { known };
