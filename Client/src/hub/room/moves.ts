import type { Box } from 'arm/protocol';

import { clear } from './clear';
import { posed } from './posed';
import type { Room } from './types';

/**
 * Whether obstacle `from` can move to `to`. The arms keep moving, and one
 * can swing into an obstacle where it stands; that arm doesn't hold the
 * obstacle there, so it can always be moved away. Everything else, and every
 * other arm, keeps it out as `fits` does.
 */
const moves = (room: Room, from: Box, to: Box) => {
  if (!clear(room, to)) {
    return false;
  }

  const already = posed(room, from);

  return posed(room, to).every((arm) => {
    return already.includes(arm);
  });
};

export { moves };
