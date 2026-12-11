import * as arm from 'arm/model/arm';
import * as solver from 'arm/model/solvers/arm';

const LINK = solver.lengths({ description: arm.MODEL });

/** Metres: a walker as it's added, half the square round them from above and their height. A walker set taller or shorter keeps these proportions (D188). */
const BODY = { radius: 0.25, height: 1.75 };

/** Metres: the shortest and the tallest a walker may be set. */
const HEIGHTS = { min: 1.4, max: 2 };

/** Metres a second. */
const SPEED = 1.2;

/** Metres. */
const CELL = 0.25;

/** Metres: half a second's walk. */
const LOOK = 0.6;

/** Seconds. */
const WAITS = {
  hold: [1, 2] as [number, number],
  goal: [2, 5] as [number, number],
  walled: 3,
};

/** A share of goals, and metres. */
const GOALS = {
  near: 1 / 3,
  reach: LINK.upper + LINK.fore + LINK.hand,
  around: 4,
  leg: 2,
};

export { BODY, CELL, GOALS, HEIGHTS, LOOK, SPEED, WAITS };
