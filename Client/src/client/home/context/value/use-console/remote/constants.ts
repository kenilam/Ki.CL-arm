import * as consoles from 'arm/hub/console';
import { CLOSED } from 'arm/hub/link';

/** Each way remote mode ends, and each reason units stand by while it runs, as its notice in the bell (D212, D213, D217). */
const LEVELS = {
  full: 'INFO',
  busy: 'INFO',
  unreachable: 'WARNING',
  version: 'WARNING',
  large: 'WARNING',
  dropped: 'WARNING',
  lost: 'WARNING',
  hour: 'INFO',
  cores: 'WARNING',
  slow: 'WARNING',
} as const;

type Kind = keyof typeof LEVELS;

/** The ends a close code names; any other is a drop once the floor ran there, and unreachable before. */
const CLOSES: Partial<Record<number, Kind>> = {
  [CLOSED.refused]: 'unreachable',
  [CLOSED.build]: 'version',
  [CLOSED.lost]: 'lost',
  [consoles.TOO_BIG]: 'large',
};

/** How long a hidden tab keeps its floor on our machines (D214). */
const HIDDEN = 5 * 60 * 1000;

/** How long after the tab is shown a close still counts as the hidden move: the runner's ping period (D221). */
const GRACE = 10 * 1000;

/** Cloud Run ends a request at 60 minutes, and the floor's socket is one; the minute left covers the save (D215). */
const HOUR = 59 * 60 * 1000;

export { CLOSES, GRACE, HIDDEN, HOUR, LEVELS };
export type { Kind };
