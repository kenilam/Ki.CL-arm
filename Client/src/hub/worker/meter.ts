import type { Meter } from './types';

/** A meter that starts at `since`, with the worlds built over the last minute kept from `built` (D186). */
const meter = ({
  since,
  built = [],
}: {
  since: number;
  built?: number[];
}): Meter => {
  return {
    since,
    ticks: 0,
    took: 0,
    slowest: 0,
    wall: 0,
    ran: 0,
    steps: 0,
    built,
    walking: 0,
    walkers: new Map(),
  };
};

export { meter };
