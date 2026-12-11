/**
 * Top speeds: joints in radians per second, the vacuum in full draws per
 * second. The turret's is lowest: it swings the whole arm.
 */
const SPEED = {
  grip: 4,
  joint: 2,
  yaw: 1.2,
};

/** How fast a joint may pick up or shed speed, in radians per second squared. */
const ACCEL = {
  joint: 6,
  yaw: 4,
};

/**
 * Pad speeds in metres per second: `fast` straight up and down, `swing`
 * across, and `slow` where it starts and stops. At an end in contact with a
 * case it eases to and from `slow` over `near` metres; at a free end it picks
 * up and sheds speed at `ramp` metres per second squared (D133).
 */
const LINE = { fast: 1.2, near: 0.25, ramp: 3, slow: 0.05, swing: 1.1 };

/** How often the arm's sensors are read, in seconds. */
const SCAN = 0.01;

/** How far a sensor sees, in metres. */
const RANGE = 0.5;

/** Half the angle of a sensor's view, in radians: a half sphere. */
const CONE = Math.PI / 2;

const FAN = { rings: 3, around: 8 };

/** How close every joint must be to its goal, in radians, to count as there. */
const SETTLED = 0.002;

const STILL = 0.01;

/** How long the joints may stand still short of where a move ends before it's stuck, in seconds: three times the longest set-down in the tests, 1.96 s; a move that ends well stands still short of its end for 8 ms at most (D179). */
const STALL = 6;

/** How long an arm that stopped for a walker waits for its sensors to read clear of walkers before it may move again, in seconds (D188). */
const CLEAR = 1;

/** How close the joints must be to pass a swing waypoint without stopping, in radians. */
const PASSING = 0.05;

export {
  ACCEL,
  CLEAR,
  CONE,
  FAN,
  LINE,
  PASSING,
  RANGE,
  SCAN,
  SETTLED,
  SPEED,
  STALL,
  STILL,
};
