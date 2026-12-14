import { local } from 'arm/controller/local';
import { create } from 'arm/station/station';

import type { Saved, Spec } from './types';

/** The station for `spec`, its arm's controller beside it on this thread, each made again from `saved` when there is one (D190), a copy's arm taken over where the station's telemetry has it (D207). */
const boot = ({ saved, ...spec }: Spec & { saved?: Saved }) => {
  const link = local({
    arm: spec.id,
    saved: saved?.arm,
    joints: saved?.station.telemetry?.joints,
  });

  return { station: create({ ...spec, link, saved: saved?.station }), link };
};

type Thread = ReturnType<typeof boot>;

export { boot };
export type { Thread };
