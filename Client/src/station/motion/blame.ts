import { TUCKS } from './constants';
import { heights } from './heights';
import { line } from './line';
import { swing } from './swing';
import { trace } from './trace';
import type { Asked } from './types';

/*
 * No way: the obstacles to blame are those that alone stand in the way of
 * a way, so moving any one of them would open it. Each way is traced once,
 * collecting what it meets, rather than searched again without each obstacle.
 */
const blame = (asked: Asked) => {
  const { from, to, facing, carried, surroundings, ends, shortWay } = asked;
  const blamed = new Set<string>();

  for (const { end, start } of heights(
    from,
    to,
    asked.highest,
    asked.hanging
  )) {
    const up = { ...from, y: start };
    const over = { ...to, y: end };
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
          swing(up, over, way, tuck),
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

export { blame };
