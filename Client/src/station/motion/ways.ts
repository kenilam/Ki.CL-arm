import { TUCKS } from './constants';
import { heights } from './heights';
import { line } from './line';
import { swing } from './swing';
import { trace } from './trace';
import type { Asked } from './types';

// What each way the arm could take meets, up, across and down, as `trace` collects it: a way that meets more than `enough` is given up.
const ways = (asked: Asked, enough: number) => {
  const { from, to, facing, carried, surroundings, ends, shortWay } = asked;
  const found: Set<string>[] = [];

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
      new Set(),
      enough
    );
    const fall =
      rise &&
      rise.size <= enough &&
      trace(
        line(over, to),
        [facing[1], facing[1]],
        carried,
        surroundings,
        ends.fall,
        rise,
        enough
      );

    if (!fall || fall.size > enough) {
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
          fall,
          enough
        );

        if (swept) {
          found.push(swept);
        }
      }
    }
  }

  return found;
};

export { ways };
