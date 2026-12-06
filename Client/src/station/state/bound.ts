import type { Station } from './station';

const bound = (station: Station, belt: string) => {
  return [station.job, ...station.queue, ...station.parked.values()].some(
    (one) => {
      return one?.belt?.id === belt;
    }
  );
};

export { bound };
