import { BUFFER, HERE } from 'arm/station/spec';

import type { Bound } from './types';

/** Where a case is bound, as a move names it: a belt by its id, the buffer, or a pallet of this cell's own. */
const toward = (to: Bound) => {
  return to === BUFFER ? BUFFER : Array.isArray(to) ? HERE : to.id;
};

export { toward };
