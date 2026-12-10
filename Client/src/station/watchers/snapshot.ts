import type { Picture } from 'arm/station/state';

const snapshot = (station: Picture) => {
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
    outbound: station.outbound,
    joints: station.telemetry?.joints ?? null,
  };
};

export { snapshot };
