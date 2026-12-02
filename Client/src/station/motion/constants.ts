/** Spacing of the poses tested along a move, in metres. */
const SAMPLE = 0.03;

/** Height the carried case keeps above anything it swings over, in metres. */
const CLEARANCE = 0.2;

/** Room kept under the arm's reach ceiling, in metres. */
const HEADROOM = 0.02;

/**
 * Share of a swing by which the pad has finished turning to its new heading:
 * early, high above everything, so it's square well before it comes down.
 */
const TURNED = 0.4;

/** Steps between the travel heights tried, in metres. */
const RISE = 0.1;

/**
 * Straight-line speeds in metres per second, and the distance from contact
 * over which the pad eases between them. `swing` is the speed between.
 */
const LINE = { fast: 1, near: 0.25, slow: 0.06, swing: 0.9 };

/** How close to the base a swing may tuck the case in to turn, in metres; none keeps the reach as it is. */
const TUCKS = [null, 1, 0.8, 0.7] as const;

export { CLEARANCE, HEADROOM, LINE, RISE, SAMPLE, TUCKS, TURNED };
