import type { Station } from './station';

const emptied = (station: Station) => {
  return (
    !station.job &&
    !station.queue.length &&
    !station.holding &&
    !station.claims.size
  );
};

export { emptied };
