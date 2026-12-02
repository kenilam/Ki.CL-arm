import { parse } from 'arm/grid/hex';
import * as scene from 'arm/hub/scene';
import type { Hub } from 'arm/hub/state';
import * as targets from 'arm/hub/targets';
import type { Station } from 'arm/station/station';
import { extent } from 'arm/station/world';

import { land } from './land';

/** Takes what a station said this tick: alarms, the cell for a simulator, cases set on belts; and passes it all on, tagged. */
const absorb = (hub: Hub, one: Station, key: string) => {
  const hex = parse(key);

  for (const event of one.drain()) {
    if (event.type === 'alarm') {
      hub.alarms.add(one.id);
    }

    // The cell as it stands, for a simulator staging it as physics: every case as its box, and the pallets they stand on.
    if (event.type === 'cell') {
      hub.feed(
        one.id,
        scene.shifted(hub, hex),
        event.cases.map((each) => {
          return { id: each.id, ...extent(each) };
        }),
        scene.pallets(one.layout),
        scene.belts(one.layout)
      );
    }

    if (event.type === 'calm') {
      hub.alarms.delete(one.id);
    }

    if (event.type === 'placed') {
      land(hub, parse(key), event.rider);
      targets.forget(hub, event.rider.id);
    }

    hub.events.push({ hex: parse(key), arm: one.id, event });
  }
};

export { absorb };
