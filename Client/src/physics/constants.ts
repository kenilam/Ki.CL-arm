import { GROUP } from 'arm/model/mjcf/constants';

// The sensors' rays meet the obstacles' group and the walkers' alone: pallets, belts and cases are there to be touched, not seen. The arm is in a group of its own, with the case it holds, so the heights leave both out (D268).
const GROUPS = { arm: GROUP, obstacles: 2, standing: 3, walkers: 4 };

/** A free body's numbers in `qpos`, its position and the quaternion of its turn, and in `qvel`. */
const FREE = { qpos: 7, qvel: 6 };

/** The world's physics step, in seconds, and the servo loop's step with it. */
const TICK = 0.002;

/** How far a case may move, in metres, and turn, in radians, from where it stood before it counts as moved. */
const DRIFT = { distance: 0.01, turn: (2 * Math.PI) / 180 };

/** How far a case moves, in metres, or turns, in radians, since its world last said where it is, before it says so again (D178). */
const SHIFT = { distance: 0.001, turn: (0.5 * Math.PI) / 180 };

/** Where a spare body moved by hand waits, and its side as built: far below the floor and spaced apart, which costs MuJoCo less than spares piled in one place. */
const PARK = { depth: -100, spacing: 2, row: 20, side: 0.2 };

/**
 * How many case bodies a world keeps at least, and where one with no case
 * on it waits: off past the floor's side, a metre up and spaced apart, held
 * there with gravity off, so it meets nothing (D184).
 */
const POOL = { least: 8, out: 1000, height: 1, spacing: 2 };

/** How far a vacuum cup's bellows travel, in metres: the pad presses on a case its face is within this of, as a cup seals anywhere in its stroke (D176). */
const STROKE = 0.01;

export { DRIFT, FREE, GROUPS, PARK, POOL, SHIFT, STROKE, TICK };
