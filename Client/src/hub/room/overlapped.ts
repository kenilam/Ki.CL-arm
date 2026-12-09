import { hits } from './hits';
import { posed } from './posed';
import type { Room } from './types';

type Floor = Pick<Room, 'lines' | 'obstacles' | 'stations' | 'targets'>;

// Each obstacle with each thing it stands in: a belt, an arm's base or its links as posed, a pallet or a case.
const meets = (floor: Floor) => {
  return new Set(
    floor.obstacles.flatMap((box) => {
      return [
        ...hits(floor, box),
        ...posed(floor, box).map(({ arm }) => {
          return arm;
        }),
      ].map((id) => {
        return `${box.id} ${id}`;
      });
    })
  );
};

/** Whether a change that leaves the floor as `after` puts anything in an obstacle: nothing stands in one, but what already stood in one on `before` doesn't stop the change (D166). */
const overlapped = (before: Floor, after: Floor) => {
  const was = meets(before);

  return [...meets(after)].some((pair) => {
    return !was.has(pair);
  });
};

export { overlapped };
export type { Floor };
