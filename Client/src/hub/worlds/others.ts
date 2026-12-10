import { centre } from 'arm/grid/hex';
import { reaches } from 'arm/grid/layout';
import { HEARS, near } from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';
import * as physics from 'arm/physics';
import type { Station } from 'arm/station';
import { ROOM } from 'arm/station/constants';

import type { everything } from './everything';

/**
 * The cases within `one`'s reach that its world doesn't hold, in its frame,
 * and how many can be there at once (D178): those there now, a belt's worth
 * of riders at their spacing on each belt past it, and one in each
 * neighbour's grip. Null when that's what it was last sent.
 */
const others = (
  hub: Hub,
  one: Station,
  floor: ReturnType<typeof everything>
) => {
  const { x, z } = centre(one.hex);
  const cases = floor
    .filter(({ owner, ...each }) => {
      return owner !== one && near(one.hex, [physics.level(each)]);
    })
    .map(({ owner: _owner, at, ...each }) => {
      return { ...each, at: { x: at.x - x, y: at.y, z: at.z - z } };
    });
  const belts = hub.floor.filter((line) => {
    return reaches(line, one.hex);
  }).length;
  const neighbours = [...hub.stations.values()].filter((each) => {
    const there = centre(each.hex);

    return each !== one && Math.hypot(there.x - x, there.z - z) <= 2 * HEARS;
  }).length;
  const room =
    cases.length + belts * Math.ceil((2 * HEARS) / ROOM) + neighbours;
  const next = { cases, room };
  const stamp = JSON.stringify(next);

  if (hub.shown.get(one) === stamp) {
    return null;
  }

  hub.shown.set(one, stamp);

  return next;
};

export { others };
