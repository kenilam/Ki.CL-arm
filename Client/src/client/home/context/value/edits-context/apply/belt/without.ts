import { index } from 'arm/grid/hex';
import type { Outbound } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

const without = ({
  cells,
  id,
  lines,
  stations,
}: Pick<Layouts['structure'], 'cells' | 'lines'> &
  Pick<Layouts, 'stations'> & { id: string }) => {
  const ends = stations
    .filter(({ layout }) => {
      return layout.belts.some((one) => {
        return one.end && one.id === id;
      });
    })
    .map(({ hex }) => {
      return index(hex);
    });

  return {
    cells: cells.filter(({ hex }) => {
      return !ends.includes(index(hex));
    }),
    lines: lines.filter((one) => {
      return one.id !== id;
    }),
  };
};

export { without };
