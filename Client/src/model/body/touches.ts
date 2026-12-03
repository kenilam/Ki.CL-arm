import type { Box } from 'arm/protocol';
import * as capsules from 'arm/model/capsules';

import { SAMPLE } from './constants';

/** A segment with a radius around it. */

const touches = (
  { from, to, radius }: capsules.Capsule,
  { min, max }: Box,
  margin: number
) => {
  const reach = radius + margin;

  // Nowhere near: the capsule's own box, grown by its reach, misses the solid.
  if (
    Math.min(from.x, to.x) - reach > max.x ||
    Math.max(from.x, to.x) + reach < min.x ||
    Math.min(from.y, to.y) - reach > max.y ||
    Math.max(from.y, to.y) + reach < min.y ||
    Math.min(from.z, to.z) - reach > max.z ||
    Math.max(from.z, to.z) + reach < min.z
  ) {
    return false;
  }

  const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const count = Math.max(1, Math.ceil(length / SAMPLE));

  for (let index = 0; index <= count; index++) {
    const share = index / count;
    const x = from.x + (to.x - from.x) * share;
    const y = from.y + (to.y - from.y) * share;
    const z = from.z + (to.z - from.z) * share;

    if (
      Math.hypot(
        Math.max(min.x - x, 0, x - max.x),
        Math.max(min.y - y, 0, y - max.y),
        Math.max(min.z - z, 0, z - max.z)
      ) < reach
    ) {
      return true;
    }
  }

  return false;
};

export { touches };
