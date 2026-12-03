import type { Station } from 'arm/station/state';

const snapshot = (station: Station) => {
  return {
    cases: station.cases,
    holding: station.holding,
    pad: station.telemetry?.pad ?? null,
    riders: [...station.riders.values()],
    queue: station.queue.map(({ target }) => {
      return target;
    }),
    parked: [...station.parked.keys()],
    job: station.job?.target ?? null,
    claims: [...station.claims.keys()],
    capacity: station.limit,
    outbound: station.outbound,
    joints: station.telemetry?.joints ?? null,
  };
};

export { snapshot };
