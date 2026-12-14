import * as consoles from 'arm/hub/console';
import { CLOSED } from 'arm/hub/link';

/** Each way remote mode ends, as its notice in the bell (D212, D217). */
const LEVELS = {
  full: 'INFO',
  busy: 'INFO',
  unreachable: 'WARNING',
  version: 'WARNING',
  large: 'WARNING',
  dropped: 'WARNING',
  lost: 'WARNING',
} as const;

type Kind = keyof typeof LEVELS;

/** The ends a close code names; any other is a drop once the floor ran there, and unreachable before. */
const CLOSES: Partial<Record<number, Kind>> = {
  [CLOSED.refused]: 'unreachable',
  [CLOSED.build]: 'version',
  [CLOSED.lost]: 'lost',
  [consoles.TOO_BIG]: 'large',
};

export { CLOSES, LEVELS };
export type { Kind };
