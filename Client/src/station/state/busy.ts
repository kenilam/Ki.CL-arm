import type { Station } from './station';

/** Whether the arm has something on: stopped, a job under way, orders waiting, or a case on the pad. */
const busy = (station: Station) => {
  return (
    station.halted ||
    !!station.job ||
    !!station.queue.length ||
    !!station.holding
  );
};

export { busy };
