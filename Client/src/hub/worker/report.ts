import type { Hub } from 'arm/hub/hub';

import { WAKE } from './constants';
import { meter } from './meter';
import type { Session, Stats } from './types';
import { walking } from './walking';

/** How often the page is told how hard the floor works, in milliseconds, and how many reports the worlds built are counted over. */
const EVERY = 1000;
const MINUTE = 60;

/** What holds an arm: its own alarm (D185), the visitor's drag (D163), the pause (D174) or its unit standing by beyond the cap (D187); otherwise it works. */
const state = (hub: Hub, arm: string): Stats['arms'][number]['state'] => {
  if (hub.alarms.has(arm)) {
    return 'alarm';
  }

  if (hub.held()) {
    return 'held';
  }

  if (!hub.playing()) {
    return 'paused';
  }

  return hub.waiting().has(arm) ? 'standby' : 'working';
};

/** How hard the floor worked since the last report, once a second, and a fresh meter for the next (D186). */
const report = (
  session: Session,
  hub: Hub
): ({ type: 'stats' } & Stats) | null => {
  const now = performance.now();
  const metered = session.meter;
  const { ticks, took, slowest, wall, ran, steps, since, built } = metered;

  if (now - since < EVERY || !ticks) {
    return null;
  }

  const stations = [...hub.stations.values()];
  const total = stations.reduce((sum, one) => {
    return sum + one.stats.built;
  }, 0);
  const minute = [...built, total].slice(-(MINUTE + 1));

  session.meter = meter({ since: now, built: minute });

  return {
    type: 'stats',
    pace: hub.playing() && wall ? ran / (wall / 1000) : null,
    load: took / ticks / WAKE,
    slowest,
    steps: steps / ticks,
    built: Math.max(0, total - minute[0]),
    cases: stations.reduce((sum, one) => {
      return sum + one.cases().length;
    }, 0),
    heap: stations.reduce((sum, one) => {
      return sum + one.stats.heap;
    }, 0),
    arms: stations.map((one) => {
      return {
        arm: one.id,
        took: one.stats.took,
        heap: one.stats.heap,
        state: state(hub, one.id),
      };
    }),
    ...walking({ meter: metered, walkers: hub.walkers() }),
  };
};

export { report };
