import { TICK } from 'arm/physics/constants';
import { index, parse } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import type { Hub } from 'arm/hub/state';
import * as structure from 'arm/hub/structure';
import * as walkers from 'arm/hub/walkers';
import * as worlds from 'arm/hub/worlds';

import { absorb } from './absorb';
import { hand } from './hand';
import { unreached } from './unreached';
import { wait } from './wait';

/**
 * One tick of `steps` steps of `TICK` seconds. The units that run are picked
 * first, and a unit beyond the cap waits with its time stopped, as the whole
 * floor does while paused (D187). The belts run, then every station and its
 * arm's world as far, each given the pallets on its slots, what rides past
 * it, the walkers in its reach (D188), and whether its arm is held: by its
 * own alarm, which stops that arm alone (D185), or by the visitor, who holds
 * every arm while they drag a change (D163). While the floor is paused a
 * tick has no time in it: nothing moves, and each station only takes the
 * changes sent it (D181). Each world is sent the cases other worlds and the
 * hub hold within its reach, where they stood after the last tick, and the
 * loose cases the hub holds in its cell (D178). Once every station has
 * answered, the hub takes what each said, the walkers take the same step
 * their bodies took in the worlds, and what was leaving goes. It settles
 * then, at once for stations on this thread.
 */
const tick = (hub: Hub, steps: number) => {
  wait(hub);
  worlds.send(hub);
  hub.floor.forEach((found) => {
    return lines.carry(hub, found, steps * TICK);
  });

  const { playing } = hub;
  const floor = worlds.everything(hub);
  // A station building its worlds after a takeover can't answer a tick yet, so the floor doesn't wait for it (D208).
  const running = [...hub.stations].filter(([, one]) => {
    return !one.building;
  });

  hand(hub);
  const settle = () => {
    running.forEach(([key, one]) => {
      return absorb(hub, one, key);
    });
    walkers.walk(hub, steps);
    unreached(hub);
    structure.settle(hub);
  };

  return new Promise<void>((done) => {
    let left = running.length;

    if (!left) {
      settle();
      done();

      return;
    }

    running.forEach(([key, one]) => {
      const hex = parse(key);
      const runs = playing && !hub.waiting.has(one.id);

      one.tick(
        {
          steps: runs ? steps : 0,
          playing: runs,
          paused: hub.held || hub.alarms.has(one.id),
          targets: hub.board.targets().filter(({ at }) => {
            return index(at.parent) === key;
          }),
          riders: lines.view(hub, hex),
          moving: lines.moving(hub, hex),
          others: worlds.others(hub, one, floor),
          walkers: walkers.within(hub, hex),
        },
        () => {
          left -= 1;

          if (left) {
            return;
          }

          settle();
          done();
        }
      );
    });
  });
};

export { tick };
