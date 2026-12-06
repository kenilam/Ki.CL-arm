import { index } from 'arm/grid/hex';
import type { Outbound } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

// The floor as it's meant to be: the hub's stations and belts without those already leaving, which the hub would read as brought back.
const wanted = ({ cells, leaving, lines }: Layouts['structure']) => {
  return {
    cells: cells.filter(({ hex }) => {
      return !leaving.cells.has(index(hex));
    }),
    lines: lines.filter(({ id }) => {
      return !leaving.lines.has(id);
    }),
  };
};

export { wanted };
