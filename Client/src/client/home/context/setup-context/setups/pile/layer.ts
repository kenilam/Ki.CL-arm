import { PALLET } from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';

const CATALOG: { size: Case['size']; mass: number }[] = [
  { size: [0.4, 0.3, 0.3], mass: 9 },
  { size: [0.5, 0.3, 0.4], mass: 12 },
  { size: [0.6, 0.35, 0.4], mass: 15 },
];

const GAP = 0.01;

// One size a layer, in rows and columns over the boards; the top layer is sometimes short a case or two.
const lay = ({
  id,
  index,
  floor,
  top,
  next,
}: {
  id: string;
  index: number;
  floor: number;
  top: boolean;
  next: () => number;
}) => {
  const { mass, size } = CATALOG[Math.floor(next() * CATALOG.length)];
  const turned = next() < 0.5;
  const [w, h, d] = size;
  const [along, across] = turned ? [d, w] : [w, d];
  const columns = Math.floor((PALLET.size[0] + GAP) / (along + GAP));
  const rows = Math.floor((PALLET.size[2] + GAP) / (across + GAP));

  return Array.from({ length: columns * rows }, (_, cell) => {
    return { column: Math.floor(cell / rows), row: cell % rows };
  })
    .filter(() => {
      return !top || next() >= 0.3;
    })
    .map(({ column, row }): Case => {
      return {
        id: `${id}-${index}-${column}-${row}`,
        mass,
        size: turned ? [d, h, w] : [w, h, d],
        at: {
          x: (column - (columns - 1) / 2) * (along + GAP),
          y: floor + h / 2,
          z: (row - (rows - 1) / 2) * (across + GAP),
        },
        yaw: 0,
      };
    });
};

export { lay };
