import { type Child, childIndex } from 'arm/grid/child';

import { build } from './build';

// The most cases the pile on a slot holds: its case sizes come from the slot, so each slot's differs.
const capacity = ({ at }: { at: Child }) => {
  return build({ id: childIndex(at), count: Infinity }).length;
};

export { capacity };
