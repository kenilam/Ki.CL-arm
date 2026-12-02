import type { Vector } from 'arm/grid/layout';
import { standing } from 'arm/station/stability';
import { extent, intersects } from 'arm/station/world';
import type { Extent } from 'arm/station/spec';

import { buries } from './buries';
import { contact } from './contact';
import { edges } from './edges';
import { flush } from './flush';
import { levels } from './levels';
import { onBuffer } from './on-buffer';
import type { Ranked, Search } from './types';

/** Every safe place on one pallet, the `order`th, turned either way, at each level, flush on each axis. */
const onPallet = (search: Search, pallet: Vector, order: number) => {
  const { layout, state, own, others, boxes, solids, reserved } = search;
  const EDGES = edges(pallet);
  const loaded = others
    .filter((one) => {
      return onBuffer(EDGES, one);
    })
    .map(extent);
  const found: Ranked[] = [];

  for (const turned of [false, true]) {
    const [w, h, d] = turned
      ? [own.size[2], own.size[1], own.size[0]]
      : own.size;
    const { xs, zs } = flush(EDGES, loaded, w, d);

    for (const level of levels(loaded)) {
      for (const x of xs) {
        for (const z of zs) {
          const box: Extent = {
            min: { x: x - w / 2, y: level, z: z - d / 2 },
            max: { x: x + w / 2, y: level + h, z: z + d / 2 },
          };

          if (
            solids.some((solid) => {
              return intersects(box, solid);
            }) ||
            !standing(layout, box, boxes)
          ) {
            continue;
          }

          const under = buries(state, reserved, box);

          found.push({
            at: { x, y: level + h / 2, z },
            facing: turned ? Math.PI / 2 : 0,
            buries: under,
            // The first pallet fills before the next; on each, the lowest level, then the snuggest, row by row from the far side.
            rank: [
              under.length ? 1 : 0,
              order,
              level,
              -contact(EDGES, box, loaded),
              -box.max.z,
              box.min.x,
            ],
          });
        }
      }
    }
  }

  return found;
};

export { onPallet };
