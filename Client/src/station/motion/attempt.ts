import { TUCKS } from './constants';
import { follows } from './follows';
import { heights } from './heights';
import { line } from './line';
import { swing } from './swing';
import type { Asked, Found } from './types';

/** The lowest height that works, level before gliding down, wide before tucked in, the short way round before the long; or none. */
const attempt = (asked: Asked): Found | null => {
  const { from, to, facing, carried, surroundings, ends, shortWay } = asked;

  for (const { end, start } of heights(
    from,
    to,
    asked.highest,
    asked.hanging
  )) {
    const up = { ...from, y: start };
    const over = { ...to, y: end };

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
            swing(up, over, way, tuck),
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

export { attempt };
