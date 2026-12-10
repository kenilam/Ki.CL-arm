import type { Picture } from './picture';

const emptied = (station: Picture) => {
  return (
    !station.job &&
    !station.queue.length &&
    !station.holding &&
    !station.claims.size
  );
};

export { emptied };
