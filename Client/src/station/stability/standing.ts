import type { Layout } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';
import { LEVEL } from 'arm/station/world';
import type { Extent } from 'arm/station/spec';

import { block } from './block';
import { LIMIT, SLENDER } from './constants';
import { span } from './span';
import { supported } from './supported';
import { within } from './within';

/** `stable`, given the boxes of the other cases, for a caller testing many places at once. */
const standing = (layout: Layout, box: Extent, others: Extent[]) => {
  if (!within(layout, box) || box.max.y - DECK > LIMIT + LEVEL) {
    return false;
  }

  if (!supported(box, others)) {
    return false;
  }

  return (box.max.y - DECK) / span(block(box, others)) <= SLENDER + 1e-9;
};

export { standing };
