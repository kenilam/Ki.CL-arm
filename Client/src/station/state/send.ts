import type { Instruction } from 'arm/protocol';

import { known } from './known';
import type { Station } from './station';

/** Sends the arm `steps` as the next revision, with what it holds and what the station knows. */
const send = (station: Station, steps: Instruction[]) => {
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
      instructions: steps,
    },
  });

  return station.revision;
};

export { send };
