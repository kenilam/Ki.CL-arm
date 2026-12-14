import * as consoles from 'arm/hub/console';

import { CLOSES, type Kind } from './constants';

/** How remote mode ended, when the floor came back here with a close code the page didn't ask for (D212). */
const ending = ({
  was,
  now,
}: {
  was: consoles.Side;
  now: consoles.Side;
}): Kind | null => {
  if (
    now.on !== 'local' ||
    was.on === 'local' ||
    now.closed === null ||
    now.closed === consoles.ASKED
  ) {
    return null;
  }

  return (
    CLOSES[now.closed] ?? (was.on === 'remote' ? 'dropped' : 'unreachable')
  );
};

export { ending };
