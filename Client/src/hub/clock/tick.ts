import { parse } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';
import * as structure from 'arm/hub/structure';

import { absorb } from './absorb';
import { unreached } from './unreached';

/**
 * Runs the lines, then every station with what rides past it, and takes
 * what the arms set down. An alarm on any arm holds the whole floor till
 * it's off again, as the visitor does while they drag a change (D163).
 */
const tick = (hub: Hub, dt: number) => {
  // While any arm is between links, the whole floor waits: belts and arms alike, so nothing moves on
  // without the arm that was working it, and the switch is one pause rather than a scramble.
  if (
    [...hub.stations.values()].some((one) => {
      return one.switching();
    })
  ) {
    return;
  }

  hub.floor.forEach((found) => {
    return lines.carry(hub, found, dt);
  });

  hub.stations.forEach((one, key) => {
    const hex = parse(key);

    one.tick(dt, hub.board, lines.view(hub, hex), lines.moving(hub, hex));
    absorb(hub, one, key);
  });
  unreached(hub);

  hub.stations.forEach((one) => {
    return one.pause(hub.alarms.size > 0 || hub.held);
  });
  structure.settle(hub);
};

export { tick };
