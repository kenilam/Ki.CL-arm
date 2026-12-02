import type { Layout } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';
import { GRAZE, LEVEL, shared } from 'arm/station/world';
import type { Extent } from 'arm/station/spec';

import { LIMIT, SLENDER, SUPPORT, TOUCH } from './constants';
import { within } from './within';

/** `stable`, given the boxes of the other cases, for a caller testing many places at once. */
const standing = (layout: Layout, box: Extent, others: Extent[]) => {
  if (!within(layout, box) || box.max.y - DECK > LIMIT + LEVEL) {
    return false;
  }

  if (Math.abs(box.min.y - DECK) >= LEVEL) {
    const rests = others.filter((other) => {
      return (
        Math.abs(other.max.y - box.min.y) < LEVEL && shared(other, box) > GRAZE
      );
    });
    const footprint = (box.max.x - box.min.x) * (box.max.z - box.min.z);
    const held = rests.reduce((sum, other) => {
      return sum + shared(other, box);
    }, 0);
    const centre = {
      x: (box.min.x + box.max.x) / 2,
      z: (box.min.z + box.max.z) / 2,
    };
    const over = rests.some((other) => {
      return (
        centre.x >= other.min.x &&
        centre.x <= other.max.x &&
        centre.z >= other.min.z &&
        centre.z <= other.max.z
      );
    });

    if (held / footprint < SUPPORT || !over) {
      return false;
    }
  }

  // The block it stands in at its level: it and the cases touching it there.
  const block = [box];

  for (const one of block) {
    for (const other of others) {
      if (
        !block.includes(other) &&
        Math.abs(other.max.y - box.max.y) < LEVEL &&
        other.min.x < one.max.x + TOUCH &&
        other.max.x > one.min.x - TOUCH &&
        other.min.z < one.max.z + TOUCH &&
        other.max.z > one.min.z - TOUCH
      ) {
        block.push(other);
      }
    }
  }

  const span = Math.min(
    Math.max(
      ...block.map(({ max }) => {
        return max.x;
      })
    ) -
      Math.min(
        ...block.map(({ min }) => {
          return min.x;
        })
      ),
    Math.max(
      ...block.map(({ max }) => {
        return max.z;
      })
    ) -
      Math.min(
        ...block.map(({ min }) => {
          return min.z;
        })
      )
  );

  return (box.max.y - DECK) / span <= SLENDER + 1e-9;
};

export { standing };
