import { local } from 'arm/controller/local';
import { create } from 'arm/station/station';

import type { Spec } from './types';

/** The station for `spec`, its arm's controller beside it on this thread. */
const boot = (spec: Spec) => {
  return create({ ...spec, link: local(spec.id) });
};

export { boot };
