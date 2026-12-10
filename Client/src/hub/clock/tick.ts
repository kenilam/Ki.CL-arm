import type { Hub } from 'arm/hub/state';
import * as worlds from 'arm/hub/worlds';
import { TICK } from 'arm/controller/constants';

import { run } from './run';

/** Runs the floor for `steps` steps of `TICK` seconds, then every arm's world as far, settling once each arm has answered. Worlds run even while the floor waits on an arm between links, since that arm answers on its first telemetry. */
const tick = (hub: Hub, steps: number) => {
  worlds.send(hub);
  run(hub, steps * TICK);

  return Promise.all(
    [...hub.stations.values()].map((one) => {
      return one.step(steps);
    })
  ).then(() => {});
};

export { tick };
