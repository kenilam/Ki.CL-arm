import type { Extent } from 'arm/trial/home/workspace/context/spec';
import { LEVEL } from 'arm/trial/home/workspace/context/world';

import { block } from './block';
import { DECK, LIMIT, SLENDER } from './constants';
import { span } from './span';
import { supported } from './supported';
import { within } from './within';

/** `stable`, given the boxes of the other cases, for a caller testing many places at once. */
const standing = (box: Extent, others: Extent[]) => {
  if (!within(box) || box.max.y - DECK > LIMIT + LEVEL) {
    return false;
  }

  if (Math.abs(box.min.y - DECK) >= LEVEL && !supported(box, others)) {
    return false;
  }

  return (box.max.y - DECK) / span(block(box, others)) <= SLENDER + 1e-9;
};

export { standing };
