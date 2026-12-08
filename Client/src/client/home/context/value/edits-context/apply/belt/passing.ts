import { index } from 'arm/grid/hex';
import type { Outbound } from 'arm/hub';
import * as lines from 'arm/hub/lines';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

const passing = ({
  after,
  arm,
  leaving,
  line,
  stations,
}: {
  after: Pick<Layouts['structure'], 'cells' | 'lines'>;
  arm: string;
  leaving: Layouts['structure']['leaving'];
  line: string;
  stations: Layouts['stations'];
}) => {
  const drawn = lines.floor(after).find(({ id }) => {
    return id === line;
  })!;
  const start = index(
    after.lines.find(({ id }) => {
      return id === line;
    })!.cells[0]
  );
  const others = lines.worked(after, drawn).filter((one) => {
    return one.arm !== arm && index(one.hex) !== start;
  });
  const ending = lines.last(after, drawn).map((one) => {
    return one.arm;
  });

  if (
    others.some((one) => {
      return ending.includes(one.arm);
    })
  ) {
    return { reason: 'end_shared' as const };
  }

  if (
    others.some((one) => {
      return stations
        .find((station) => {
          return station.arm === one.arm;
        })
        ?.layout.belts.some(({ id }) => {
          return !leaving.lines.has(id);
        });
    })
  ) {
    return { reason: 'passes_station' as const };
  }

  return {
    ...after,
    drawn,
    joining: others.map(({ hex }) => {
      return hex;
    }),
  };
};

export { passing };
