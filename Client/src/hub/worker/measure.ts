import type { Hub } from 'arm/hub/state';
import { TICK } from 'arm/physics/constants';

import type { Session } from './types';

/** Counts one tick: the milliseconds it took, the real time since the wake before it, the steps it ran and whether the floor played, so its steps were floor time (D186), and what walking took (D188). */
const measure = (
  { meter }: Pick<Session, 'meter'>,
  {
    took,
    wall,
    steps,
    playing,
    stepped,
  }: {
    took: number;
    wall: number;
    steps: number;
    playing: boolean;
    stepped: Hub['stepped'];
  }
) => {
  meter.ticks += 1;
  meter.took += took;
  meter.slowest = Math.max(meter.slowest, took);
  meter.wall += wall;
  meter.steps += steps;
  meter.ran += playing ? steps * TICK : 0;
  meter.walking += stepped.took;
  stepped.walkers.forEach(({ took: one, searches }, id) => {
    const was = meter.walkers.get(id);

    meter.walkers.set(id, {
      took: (was?.took ?? 0) + one,
      searches: (was?.searches ?? 0) + searches,
    });
  });
};

export { measure };
