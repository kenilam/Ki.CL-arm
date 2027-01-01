// Grid
import { PALLET } from 'arm/grid/layout';

/** How many pauses a plan being worked out moves on by each tick (D177). */
const PACE = 2;

/** The top of a pallet's boards, where the first layer stands. */
const DECK = PALLET.size[1];

/** Room kept on a belt round a drop for the last case to move on, in metres. */
const ROOM = 0.6;

/**
 * How far up the belt the arm looks before coming down onto it, in metres:
 * the room, and what the belt carries along in the time it takes to come
 * down and let go, about two and a half seconds.
 */
const LOOKOUT = ROOM + 0.35 * 2.5;

/** Seconds after an obstacle last moved before refused cases are tried again. */
/** How long the station waits after a refused plan before sending again, in seconds: refusals that come from a mismatch do not clear by themselves, so asking every tick only floods the log. */
const RESEND = 1;

/** How close the pad must be to the end of a move into a grip, in metres, for the arm to count as gripping: the station's word of the step may be a report behind. */
const GRIPPING = 0.02;

/**
 * How much lower a physical arm runs than its model, in metres: gravity and drive lag together. Swings for an arm
 * with a body clear the stacks by this much more, so a case it carries does not clip what it swings over.
 */
const SAG = 0.12;

const SETTLE = 0.4;

/** How long an arm waits before it plans again a case it found no way for with nothing to blame, in seconds, as a walled-in walker waits (D245). */
const AGAIN = 3;

/** How far a pallet's centre may be off a slot's and still stand on it, in metres. */
const ONSLOT = 0.05;

/** How far before the pick zone a case is when the end arm moves over the zone to meet it, in metres. */
const COMING = 2.5;

/** How high above the belt the end arm waits for a case, in metres. */
const HOVER = 0.9;

/** The tallest case that rides a belt, in metres: a held case above that is out of the way of the next. */
const TALLEST = 0.45;

/** The pad's top speed after a P0, in metres per second: the back-off and the first move after it, at ISO 10218's limit for manual mode, where a person may be beside the arm (D176). */
const MANUAL = 0.25;

/** How far apart the points of the pad's path the station keeps are, and how much of it, in metres: a back-off retraces it (D176). */
const TRAIL = { step: 0.02, length: 2 };

/** How many times in a row the policy may fail on a case before the case waits for the cell to change (D368). */
const TRIES = 3;

export {
  AGAIN,
  COMING,
  DECK,
  GRIPPING,
  HOVER,
  LOOKOUT,
  MANUAL,
  ONSLOT,
  RESEND,
  ROOM,
  PACE,
  SAG,
  SETTLE,
  TALLEST,
  TRAIL,
  TRIES,
};
