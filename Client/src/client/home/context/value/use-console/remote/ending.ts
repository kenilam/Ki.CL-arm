import * as consoles from 'arm/hub/console';
import { CLOSED } from 'arm/hub/link';

import { CLOSES, type Kind } from './constants';

/** How remote mode ended, when the floor came back here with a close code the page didn't ask for (D212). A runner that stopped ended nothing (D240). */
const ending = ({
  was,
  now,
  away,
}: {
  was: consoles.Side;
  now: consoles.Side;
  away: boolean;
}): Kind | null => {
  if (
    now.on !== 'local' ||
    was.on === 'local' ||
    now.closed === null ||
    now.closed === consoles.ASKED ||
    now.closed === CLOSED.goingAway
  ) {
    return null;
  }

  const kind =
    CLOSES[now.closed] ?? (was.on === 'remote' ? 'dropped' : 'unreachable');

  return kind === 'dropped' && away ? null : kind;
};

export { ending };
