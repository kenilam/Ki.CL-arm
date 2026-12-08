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

/** The servo loop's step, in seconds: a thousand a second, as a controller box runs. */
const TICK = 0.001;

/** How often the arm's sensors are read, in seconds. */
const SCAN = 0.01;

/** How often telemetry goes out, in seconds. */
const REPORT = 1 / 60;

/** How close every joint must be to its goal, in radians, to count as there. */
const SETTLED = 0.002;

/** How close the joints must be to pass a swing waypoint without stopping, in radians. */
const PASSING = 0.05;

export { ACCEL, LINE, PASSING, REPORT, SCAN, SETTLED, SPEED, TICK };
