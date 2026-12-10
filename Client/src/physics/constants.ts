// The sensors' rays meet the obstacles' group alone: pallets, belts and cases are there to be touched, not seen.
const GROUPS = { obstacles: 2, standing: 3 };

/** A free body's numbers in `qpos`, its position and the quaternion of its turn, and in `qvel`. */
const FREE = { qpos: 7, qvel: 6 };

/** The world's physics step, in seconds, and the servo loop's step with it. */
const TICK = 0.002;

/** How far a case may move, in metres, and turn, in radians, from where it stood before it counts as moved. */
const DRIFT = { distance: 0.01, turn: (2 * Math.PI) / 180 };

export { DRIFT, FREE, GROUPS, TICK };
