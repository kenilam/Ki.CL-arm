import { DECK } from 'arm/station/constants';
import { GRAZE, LEVEL, shared } from 'arm/station/world';
import type { Extent } from 'arm/station/spec';

import { SUPPORT } from './constants';

/** Whether `box` stands on the boards, or on cases under enough of it with its centre over one of them. */
const supported = (box: Extent, others: Extent[]) => {
  if (Math.abs(box.min.y - DECK) < LEVEL) {
    return true;
  }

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

  if (held / footprint < SUPPORT) {
    return false;
  }

  return over;
};

export { supported };
