import { PALLET } from 'arm/grid/layout';
import { supported } from 'arm/station/stability';
import type { Case } from 'arm/station/spec';
import { extent } from 'arm/station/world';

const CATALOG: { size: Case['size']; mass: number }[] = [
  { size: [0.4, 0.3, 0.3], mass: 9 },
  { size: [0.5, 0.3, 0.4], mass: 12 },
  { size: [0.6, 0.35, 0.4], mass: 15 },
];

const GAP = 0.01;

// Each case has an id of its own, since a moved pallet carries its cases and a new one may take the slot they came from (D155). A layer takes only the spots where a case stands on the cases laid under it, by the station's own rule.
const lay = ({
  floor,
  room,
  next,
  under,
}: {
  floor: number;
  room: number;
  next: () => number;
  under: Case[];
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
    .map(({ column, row }): Case => {
      return {
        id: crypto.randomUUID(),
        mass,
        size: turned ? [d, h, w] : [w, h, d],
        at: {
          x: (column - (columns - 1) / 2) * (along + GAP),
          y: floor + h / 2,
          z: (row - (rows - 1) / 2) * (across + GAP),
        },
        yaw: 0,
      };
    })
    .filter((one) => {
      return supported(extent(one), under.map(extent));
    })
    .slice(0, room);
};

export { lay };
