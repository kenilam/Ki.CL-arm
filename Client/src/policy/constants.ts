/** How many physics steps of 2 ms the policy acts every: 32 ms, on a clock of its own, in training and on the floor alike (D267). */
const STEPS = 16;

/** How far apart the height rays stand, in metres, in rows a quarter of that off the round numbers, so no ray runs down a box's edge, where 32-bit and 64-bit floats can each pick a different side (D272). */
const HEIGHTS = { step: 0.1 };

/** Where the policy's vacuum number opens the valve, above it, and shuts it, below its negative; in between the valve stays as it was (D274). */
const VALVE = 0.5;

/** How far each joint's target may stand from its measured angle, in ticks of the joint's top move (D290): a free joint at top speed trails by less than one, so only a blocked one is held. */
const BAND = 2;

/** How the judge ends a job by time (D250, D293): failed once its best distance so far hasn't been bettered by `margin` metres for `seconds`, or once `late` seconds have gone by. */
const PROGRESS = { margin: 0.02, seconds: 5, late: 20 };

/** How much of a direction must be left laid flat for it to point anywhere about the vertical (D298, D301): less, within 5.7° of vertical, and it reads as 0. */
const FLAT = 0.1;

/** How far the pad moves from where a slow start began before its cap lifts, in metres: the distance the arm brakes in from full speed (D176, D368). */
const LIFT = 0.3;

/** What each part of the case's offset from its spot is divided by, in metres, before it's held to −1..1 (D384): a centimetre reads as 0.2, where a place over the reach reads it as 0.004. */
const OFFSET = 0.05;

export { BAND, FLAT, HEIGHTS, LIFT, OFFSET, PROGRESS, STEPS, VALVE };
