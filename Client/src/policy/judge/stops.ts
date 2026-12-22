import { dropped } from './dropped';
import { touched } from './touched';
import type { Given, Reason } from './types';
import type { weigh } from './weigh';

/**
 * What stops a job at once, in the order it names itself (D275): a touch
 * the arm shouldn't make, a sighting of something not known, a missed pick,
 * and a case let go with nothing under it (D393).
 */
const stops = ({
  given: { reading, goal, event },
  weighed: { settle },
}: {
  given: Given;
  weighed: ReturnType<typeof weigh>;
}): [Reason, boolean][] => {
  return [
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
    ['dropped', dropped({ contacts: reading.contacts, event })],
  ];
};

export { stops };
