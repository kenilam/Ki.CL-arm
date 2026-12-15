import type { Extent } from 'arm/trial/home/workspace/context/spec';
import { intersects } from 'arm/trial/home/workspace/context/world';

import { buries } from './buries';
import { contact } from './contact';
import { flush } from './flush';
import { standing } from './stability';
import type { Ranked, Search } from './types';

const ranked = (
  { state, own, boxes, loaded, solids, levels, reserved }: Search,
  turned: boolean
): Ranked[] => {
  const [w, h, d] = turned ? [own.size[2], own.size[1], own.size[0]] : own.size;
  const { xs, zs } = flush(loaded, w, d);
  const found: Ranked[] = [];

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
          !standing(box, boxes)
        ) {
          continue;
        }

        const buried = buries(state, reserved, box);

        found.push({
          at: { x, y: level + h / 2, z },
          buries: buried,
          // Then row by row from the far side, so the rows nearest the arm stay free to reach over.
          rank: [
            buried.length ? 1 : 0,
            level,
            -contact(box, loaded),
            -box.max.z,
            box.min.x,
          ],
          turned,
        });
      }
    }
  }

  return found;
};

export { ranked };
