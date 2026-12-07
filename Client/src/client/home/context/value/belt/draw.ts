import { type Hex, index, neighbour, type Side } from 'arm/grid/hex';
import type { Outbound } from 'arm/hub';
import * as structures from 'arm/hub/structure';

import { wanted } from 'arm/client/home/context/value/wanted';

import { passing } from './passing';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

const draw = ({
  drawing: { arm, hex, length, line, side },
  floor: { lines: laid, stations, structure },
}: {
  drawing: {
    hex: Hex;
    side: Side;
    length: number;
    line: string;
    arm: string;
  };
  floor: Pick<Layouts, 'lines' | 'stations' | 'structure'>;
}) => {
  const key = index(hex);
  const station = stations.find((one) => {
    return index(one.hex) === key;
  });
  if (!station || structure.leaving.cells.has(key)) {
    return { reason: 'gone' as const };
  }

  if (
    station.layout.belts.some(({ id }) => {
      return !structure.leaving.lines.has(id);
    })
  ) {
    return { reason: 'loads_belt' as const };
  }

  const along = Array.from({ length: length - 1 }).reduce<Hex[]>(
    (cells) => {
      return [...cells, neighbour(cells[cells.length - 1], side)];
    },
    [hex]
  );
  const before = wanted(structure);
  const after = {
    cells: [...before.cells, { hex: along[along.length - 1], arm }],
    lines: [...before.lines, { id: line, cells: along }],
  };
  const reason = structures.rules(
    { ...structure, floor: laid },
    after.cells,
    after.lines
  );

  if (reason) {
    return { reason };
  }

  return passing({ after, arm, leaving: structure.leaving, line, stations });
};

export { draw };
