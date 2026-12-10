// The sensors' rays meet the obstacles' group alone: pallets, belts and cases are there to be touched, not seen.
const GROUPS = { obstacles: 2, standing: 3 };

/** A free body's numbers in `qpos`, its position and the quaternion of its turn, and in `qvel`. */
const FREE = { qpos: 7, qvel: 6 };

export { FREE, GROUPS };
