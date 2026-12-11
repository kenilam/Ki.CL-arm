import { TICK } from 'arm/physics/constants';

import type { Session } from './types';

/** Counts one tick: the milliseconds it took, the real time since the wake before it, the steps it ran and whether the floor played, so its steps were floor time (D186). */
const measure = (
  { meter }: Session,
  {
    took,
    wall,
    steps,
    playing,
  }: { took: number; wall: number; steps: number; playing: boolean }
) => {
  meter.ticks += 1;
  meter.took += took;
  meter.slowest = Math.max(meter.slowest, took);
  meter.wall += wall;
  meter.steps += steps;
  meter.ran += playing ? steps * TICK : 0;
};

export { measure };
