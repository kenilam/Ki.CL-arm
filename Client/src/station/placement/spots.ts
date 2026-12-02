import type { Layout, Vector } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';
import { standing } from 'arm/station/stability';
import {
  cases,
  extent,
  GRAZE,
  intersects,
  LEVEL,
  shared,
} from 'arm/station/world';
import type { Extent, Spot, World } from 'arm/station/spec';

import { GAP } from './constants';
import { contact } from './contact';
import { edges } from './edges';
import { onBuffer } from './on-buffer';

/**
 * Safe places on `pallets` for case `id`, best first: the first pallet
 * before the next, on each the lowest level first, then the snuggest,
 * packed against walls and neighbours, filling from the far side. Candidates
 * stand flush against a wall or a case on each axis, turned either way, on
 * the boards or on a case's top. A place over a `reserved` case, one still
 * to be picked up, lists it in `buries` and comes after every place that
 * buries nothing.
 */
const spots = (
  layout: Layout,
  state: World,
  id: string,
  reserved: string[] = [],
  pallets: Vector[] = layout.buffer ? [layout.buffer] : []
): Spot[] => {
  const own = state.cases[id];

  if (!own) {
    return [];
  }

  const others = cases(state).filter((other) => {
    return other.id !== id;
  });
  const boxes = others.map(extent);
  const solids = [...boxes, ...state.obstacles];
  const found: (Spot & { rank: number[] })[] = [];

  pallets.forEach((pallet, order) => {
    const EDGES = edges(pallet);
    const loaded = others
      .filter((one) => {
        return onBuffer(EDGES, one);
      })
      .map(extent);
    const levels = [
      ...new Set([
        DECK,
        ...loaded.map(({ max }) => {
          return max.y;
        }),
      ]),
    ].sort((a, b) => {
      return a - b;
    });

    for (const turned of [false, true]) {
      const [w, h, d] = turned
        ? [own.size[2], own.size[1], own.size[0]]
        : own.size;
      const xs = [
        EDGES.x[0] + w / 2,
        EDGES.x[1] - w / 2,
        ...loaded.flatMap(({ min, max }) => {
          return [max.x + GAP + w / 2, min.x - GAP - w / 2];
        }),
      ];
      const zs = [
        EDGES.z[0] + d / 2,
        EDGES.z[1] - d / 2,
        ...loaded.flatMap(({ min, max }) => {
          return [max.z + GAP + d / 2, min.z - GAP - d / 2];
        }),
      ];

      for (const level of levels) {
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

            const buries = reserved.filter((other) => {
              const kept = state.cases[other];

              return (
                kept &&
                shared(box, extent(kept)) > GRAZE &&
                box.min.y > extent(kept).max.y - LEVEL
              );
            });

            found.push({
              at: { x, y: level + h / 2, z },
              facing: turned ? Math.PI / 2 : 0,
              buries,
              // The first pallet fills before the next; on each, the lowest level, then the snuggest, row by row from the far side.
              rank: [
                buries.length ? 1 : 0,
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
  });

  const before = (a: number[], b: number[]) => {
    for (let index = 0; index < a.length; index++) {
      if (Math.abs(a[index] - b[index]) > 1e-6) {
        return a[index] - b[index];
      }
    }

    return 0;
  };

  // A spot beside a case and one against an edge often land on the same point: each place once, so the tries aren't spent on one.
  const seen = new Set<string>();
  const key = ({ at, facing }: Spot) => {
    return [at.x, at.y, at.z, facing]
      .map((value) => {
        return value.toFixed(3);
      })
      .join();
  };

  return found
    .sort((a, b) => {
      return before(a.rank, b.rank);
    })
    .map(({ at, buries, facing }) => {
      return { at, buries, facing };
    })
    .filter((spot) => {
      return !seen.has(key(spot)) && seen.add(key(spot));
    });
};

export { spots };
