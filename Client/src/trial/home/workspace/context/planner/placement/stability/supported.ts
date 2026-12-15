import type { Extent } from 'arm/trial/home/workspace/context/spec';
import { GRAZE, LEVEL, shared } from 'arm/trial/home/workspace/context/world';

import { SUPPORT } from './constants';

const supported = (box: Extent, others: Extent[]) => {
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

  return true;
};

export { supported };
