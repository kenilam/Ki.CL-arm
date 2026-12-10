/** Heights above a case's top where the arm's reach down to it is checked, in metres. */
const REACH = [0, 0.3, 0.6];

/** How many places a case tries before it counts as having nowhere to go. */
const TRIES = 8;

/** How far the pad comes back in from a belt once its case is down, in metres: clear of what rides past. */
const BACK = 0.6;

/** How long a set-down spot is tried for in physics, in seconds (D173). */
const TRIAL = 0.5;

/** How many physics steps a set-down test runs between pauses (D177). */
const PAUSE = 25;

export { BACK, PAUSE, REACH, TRIAL, TRIES };
