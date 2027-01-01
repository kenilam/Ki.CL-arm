import { local } from 'arm/controller/local';
import type { Network } from 'arm/policy';
import { create } from 'arm/station/station';

import type { Saved, Spec } from './types';

/** The station for `spec`, its arm's controller beside it on this thread with the `network` of the policy it names, each made again from `saved` when there is one (D190), a copy's arm taken over where the station's telemetry has it (D207). */
const boot = ({
  saved,
  network,
  ...spec
}: Spec & { saved?: Saved; network?: Network | null }) => {
  const link = local({
    arm: spec.id,
    saved: saved?.arm,
    joints: saved?.station.telemetry?.joints,
    network,
  });

  return { station: create({ ...spec, link, saved: saved?.station }), link };
};

type Thread = ReturnType<typeof boot>;

export { boot };
export type { Thread };
