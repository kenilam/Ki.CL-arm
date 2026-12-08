import { index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import type { useHomeContext } from 'arm/client/home/context';

type Home = ReturnType<typeof useHomeContext>;

// The ids outlined and framed for `id`: a belt's whole unit with its pallets (D125), an arm with the pallets in its cell, or its whole unit while that moves (D127), else the one id.
const members = ({
  id,
  lines,
  moving,
  structure,
  targets,
}: Pick<Home, 'lines' | 'structure' | 'targets'> & {
  id: string;
  moving: boolean;
}) => {
  const floor = { ...structure, floor: lines };
  const units = (moving ? (['arm', 'belt'] as const) : (['belt'] as const)).map(
    (kind) => {
      return structures.unit(floor, { kind, id });
    }
  );
  const cells = [
    ...structure.cells.filter(({ arm }) => {
      return arm === id;
    }),
    ...units.flatMap((unit) => {
      return unit.cells;
    }),
  ];

  return [
    id,
    ...cells.map(({ arm }) => {
      return arm;
    }),
    ...units.flatMap((unit) => {
      return unit.lines.map((line) => {
        return line.id;
      });
    }),
    ...targets
      .filter(({ at }) => {
        return cells.some(({ hex }) => {
          return index(hex) === index(at.parent);
        });
      })
      .map((target) => {
        return target.id;
      }),
  ];
};

export { members };
