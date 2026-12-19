import type { Line } from 'arm/hub';
import * as lines from 'arm/hub/lines';
import type { Landed } from 'arm/hub/structure';

import type { Answered, Reason } from './types';

// A moved belt may pass an arm outside the unit, which then loads it, but not one at its end or one on another belt (D100).
const joined = ({
  arms,
  laid,
  line,
  stations,
}: {
  arms: string[];
  laid: Landed['laid'];
  line: Line;
  stations: Answered['stations'];
}): Reason | null => {
  const drawn = laid.floor.find(({ id }) => {
    return id === line.id;
  })!;
  const ending = lines.last(laid, drawn);
  const others = lines.worked(laid, drawn).filter(({ arm }) => {
    return !arms.includes(arm);
  });

  if (
    others.some(({ arm }) => {
      return ending.some((one) => {
        return one.arm === arm;
      });
    })
  ) {
    return 'end_shared';
  }

  return others.some(({ arm }) => {
    return stations
      .find((one) => {
        return one.arm === arm;
      })
      ?.layout.belts.some(({ id }) => {
        return !laid.leaving.lines.has(id);
      });
  })
    ? 'passes_station'
    : null;
};

export { joined };
