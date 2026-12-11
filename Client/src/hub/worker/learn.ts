import type { Hub } from 'arm/hub/hub';

import { AIM, GROW, OVER, SHED, TRIAL, UNDER } from './constants';
import type { Learning, Stats } from './types';

/**
 * Learns the cap from a second's load (D187). Once the load has stayed over
 * `OVER` for `SHED` seconds, the cap drops in one step to the arms running
 * scaled to `AIM`. Once it has stayed under `UNDER` for `wait` seconds with
 * a unit waiting, the cap grows by that unit, which is then on trial: if the
 * cap drops within `TRIAL` seconds the next wait doubles, and otherwise it
 * goes back to `GROW`. A paused floor measures nothing.
 */
const learn = ({
  learning,
  hub,
  stats,
}: {
  learning: Learning;
  hub: Pick<Hub, 'cap' | 'capacity'>;
  stats: Pick<Stats, 'pace' | 'load'>;
}) => {
  if (stats.pace === null) {
    learning.over = 0;
    learning.under = 0;

    return;
  }

  const { running, next } = hub.capacity();

  learning.over = stats.load > OVER ? learning.over + 1 : 0;
  learning.under = stats.load < UNDER && next !== null ? learning.under + 1 : 0;

  if (learning.over >= SHED) {
    learning.arms = Math.max(
      1,
      Math.min(learning.arms, Math.floor((running * AIM) / stats.load))
    );
    learning.wait = learning.trial ? learning.wait * 2 : learning.wait;
    learning.trial = 0;
    learning.over = 0;
    hub.cap(learning.arms);

    return;
  }

  if (learning.trial) {
    learning.trial -= 1;
    learning.wait = learning.trial ? learning.wait : GROW;
  }

  if (next === null || learning.under < learning.wait) {
    return;
  }

  learning.arms = running + next;
  learning.trial = TRIAL;
  learning.under = 0;
  hub.cap(learning.arms);
};

export { learn };
