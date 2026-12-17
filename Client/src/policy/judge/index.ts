import { NUMBERS } from 'arm/policy/numbers';

import { done } from './done';
import { touched } from './touched';
import type { Given, Judged, Reason } from './types';
import { weigh } from './weigh';

const { seconds: wait, late } = NUMBERS.judge.progress;

/** What the judge starts each goal with. */
const BEGIN: Judged = {
  seconds: 0,
  best: null,
  since: 0,
  picked: null,
  last: null,
};

/**
 * The job judged every 32 ms (D267, D275): failed on a touch it shouldn't
 * make, a sighting of something not known or a missed pick, then done, then
 * failed with no progress for 5 s or 20 s gone by (D293), with what it
 * carries to the next tick. The distance measured changes at the first grip,
 * so the best starts again there.
 */
const judge = (given: Given) => {
  const { reading, goal, event } = given;
  const weighed = weigh(given);
  const { seconds, best, since, picked, settle } = weighed;
  const failures: [Reason, boolean][] = [
    [
      'touch',
      touched({
        contacts: reading.contacts,
        settling: settle.some((left) => {
          return left !== null && left <= 0;
        }),
      }),
    ],
    [
      'seen',
      reading.sensors.some(({ seen }) => {
        return seen.some((id) => {
          return !goal.known.includes(id);
        });
      }),
    ],
    ['missed', event === 'missed'],
  ];
  const timing: [Reason, boolean][] = [
    ['late', seconds >= late],
    ['stalled', seconds - since >= wait],
  ];
  const stop = failures.find(([, happened]) => {
    return happened;
  });
  const finished = !stop && done({ given, weighed });
  const after = finished
    ? undefined
    : (stop ??
      timing.find(([, happened]) => {
        return happened;
      }));

  return {
    verdict: finished ? 'done' : after ? 'failed' : null,
    reason: after?.[0] ?? null,
    judged: {
      seconds,
      best,
      since,
      picked,
      last: { pad: reading.pad, goal: reading.goal },
    },
  };
};

export { BEGIN, judge, weigh };
export type { Given, Judged, Reason };
