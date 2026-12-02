import type { Point } from 'arm/protocol';
import { extent } from 'arm/station/world';
import type { Case } from 'arm/station/spec';

/** The middle of a case's top face, where the pad takes it. */
const top = (one: Case): Point => {
  return { ...one.at, y: extent(one).max.y };
};

export { top };
