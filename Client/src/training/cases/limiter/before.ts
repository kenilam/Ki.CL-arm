import { SECONDS } from './constants';

/** How far a target `room` from its limit can move in a tick and still stop: the inverse of the limiter's braking. */
const before = (acceleration: number, room: number) => {
  return room ** 2 / (2 * acceleration * SECONDS ** 2) + room;
};

export { before };
