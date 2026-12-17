/** How many physics steps of 2 ms the policy acts every: 32 ms, on a clock of its own, in training and on the floor alike (D267). */
const STEPS = 16;

/** How far apart the height rays stand, in metres, in rows a quarter of that off the round numbers, so no ray runs down a box's edge, where 32-bit and 64-bit floats can each pick a different side (D272). */
const HEIGHTS = { step: 0.1 };

/** Where the policy's vacuum number opens the valve, above it, and shuts it, below its negative; in between the valve stays as it was (D274). */
const VALVE = 0.5;

/** How far each joint's target may stand from its measured angle, in ticks of the joint's top move (D290): a free joint at top speed trails by less than one, so only a blocked one is held. */
const BAND = 2;

export { BAND, HEIGHTS, STEPS, VALVE };
