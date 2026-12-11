import type { Instruction } from 'arm/protocol';
import { MANUAL } from 'arm/station/constants';

import { known } from './known';
import type { Station } from './station';

/** Sends the arm `steps` as the next revision, with what it holds and what the station knows; after a P0, its first move runs at `MANUAL` (D176). */
const send = (station: Station, steps: Instruction[]) => {
  const first = steps.findIndex((step) => {
    return step.do === 'move';
  });
  const slow = station.slow && first >= 0;

  if (first >= 0) {
    station.slow = false;
  }

  station.revision += 1;
  station.link.send({
    type: 'load',
    arm: station.id,
    plan: {
      arm: station.id,
      revision: station.revision,
      holding: station.holding?.id ?? null,
      known: known(station).map(({ id }) => {
        return id;
      }),
      instructions: steps.map((step, index) => {
        return slow && index === first ? { ...step, speed: MANUAL } : step;
      }),
    },
  });

  return station.revision;
};

export { send };
