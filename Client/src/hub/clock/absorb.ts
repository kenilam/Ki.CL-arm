import { parse } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import * as targets from 'arm/hub/targets';
import type { Station } from 'arm/station/station';

import { land } from './land';

/** Takes what a station said this tick: alarms and cases set on belts; and passes it all on, tagged. */
const absorb = (hub: Hub, one: Station, key: string) => {
  const hex = parse(key);

  for (const event of one.drain()) {
    if (event.type === 'alarm') {
      hub.alarms.add(one.id);
    }

    if (event.type === 'calm') {
      hub.alarms.delete(one.id);
    }

    if (event.type === 'placed') {
      land(hub, hex, event.rider);
      targets.forget(hub, event.rider.id);
    }

    hub.events.push({ hex, arm: one.id, event });
  }
};

export { absorb };
