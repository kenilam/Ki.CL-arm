import type { Picture } from './picture';

const bound = (station: Picture, belt: string) => {
  return [station.job, ...station.queue, ...station.parked.values()].some(
    (one) => {
      return one?.belt?.id === belt;
    }
  );
};

export { bound };
