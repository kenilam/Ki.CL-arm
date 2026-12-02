import type { Point } from 'arm/protocol';
import type { Carried } from 'arm/model/body';
import type { Waypoint } from 'arm/station/spec';

import { around } from './around';
import { TUCKS } from './constants';
import { follows } from './follows';
import { heights } from './heights';
import { line } from './line';
import { swing } from './swing';
import { trace } from './trace';
import { turning } from './turning';
import type { Surroundings } from './types';

/**
 * A way for the pad from `from` to `to` that goes straight up, swings at a
 * safe height, and comes straight down: the lowest height that works, wide
 * before tucked in, the short way round before the long. `rise` and `fall` say whether the ends are
 * in contact with a case, where only the links must keep off the stacks.
 * Returns the waypoints after `from`, or a way to find what's in the way.
 */
const transfer = (
  from: Point,
  to: Point,
  facing: [number, number],
  carried: Carried | undefined,
  surroundings: Surroundings,
  highest: number,
  ends: { rise: boolean; fall: boolean }
): { waypoints: Waypoint[] } | { blocked: () => string[] } => {
  const hanging = carried ? carried.size[1] : 0;
  const shortWay = ((): 1 | -1 => {
    let sweep = around(to) - around(from);

    while (sweep > Math.PI) {
      sweep -= Math.PI * 2;
    }
    while (sweep < -Math.PI) {
      sweep += Math.PI * 2;
    }

    return sweep >= 0 ? 1 : -1;
  })();

  const attempt = (surroundings: Surroundings) => {
    for (const y of heights(from, to, highest, hanging)) {
      const up = { ...from, y };
      const over = { ...to, y };

      if (
        !follows(
          line(from, up),
          [facing[0], facing[0]],
          carried,
          surroundings,
          ends.rise
        )
      ) {
        continue;
      }

      if (
        !follows(
          line(over, to),
          [facing[1], facing[1]],
          carried,
          surroundings,
          ends.fall
        )
      ) {
        continue;
      }

      for (const tuck of TUCKS) {
        for (const way of [shortWay, -shortWay as 1 | -1]) {
          if (
            follows(
              swing(up, over, y, way, tuck),
              facing,
              carried,
              surroundings,
              false
            )
          ) {
            return { up, over, way, tuck };
          }
        }
      }
    }

    return null;
  };

  /*
   * No way: the obstacles to blame are those that alone stand in the way of
   * a way, so moving any one of them would open it. Each way is traced once,
   * collecting what it meets, rather than searched again without each obstacle.
   */
  const blame = () => {
    const blamed = new Set<string>();

    for (const y of heights(from, to, highest, hanging)) {
      const up = { ...from, y };
      const over = { ...to, y };
      const rise = trace(
        line(from, up),
        [facing[0], facing[0]],
        carried,
        surroundings,
        ends.rise,
        new Set()
      );
      const fall =
        rise &&
        rise.size < 2 &&
        trace(
          line(over, to),
          [facing[1], facing[1]],
          carried,
          surroundings,
          ends.fall,
          rise
        );

      if (!fall || fall.size > 1) {
        continue;
      }

      for (const tuck of TUCKS) {
        for (const way of [shortWay, -shortWay as 1 | -1]) {
          const swept = trace(
            swing(up, over, y, way, tuck),
            facing,
            carried,
            surroundings,
            false,
            fall
          );

          if (swept?.size === 1) {
            swept.forEach((id) => {
              return blamed.add(id);
            });
          }
        }
      }
    }

    return surroundings.obstacles
      .filter(({ id }) => {
        return blamed.has(id);
      })
      .map(({ id }) => {
        return id;
      });
  };

  const found = attempt(surroundings);

  // Worked out only when asked for: a caller with other ways to try seldom needs it.
  if (!found) {
    return { blocked: blame };
  }

  const { up, over, way, tuck } = found;
  // The swing's own points, thinned: every tenth keeps its shape round the base.
  const bends = swing(up, over, up.y, way, tuck).filter((_, index, all) => {
    return index > 0 && (index % 10 === 0 || index === all.length - 1);
  });

  return {
    waypoints: [
      { target: up, facing: facing[0], ease: 'leave' },
      ...bends.map((target, index): Waypoint => {
        return {
          target,
          facing: turning(facing, (index + 1) / bends.length),
          ease: 'swing',
        };
      }),
      { target: to, facing: facing[1], ease: 'arrive' },
    ],
  };
};

export { transfer };
