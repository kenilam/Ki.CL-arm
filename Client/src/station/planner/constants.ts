/** Heights above a case's top where the arm's reach down to it is checked, in metres. */
const REACH = [0, 0.3, 0.6];

/** How many places a case tries before it counts as having nowhere to go. */
const TRIES = 8;

/** The tallest case a belt carries, in metres: a swing across a belt keeps clear of what rides it. */
const TALLEST = 0.45;

/** How far the pad comes back in from a belt once its case is down, in metres: clear of what rides past. */
const BACK = 0.6;

export { BACK, REACH, TALLEST, TRIES };
