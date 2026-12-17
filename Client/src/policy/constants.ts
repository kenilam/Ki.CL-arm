/** How many physics steps of 2 ms the policy acts every: 32 ms, on a clock of its own, in training and on the floor alike (D267). */
const STEPS = 16;

/** How far apart the height rays stand, in metres, in rows a quarter of that off the round numbers, so no ray runs down a box's edge, where 32-bit and 64-bit floats can each pick a different side (D272). */
const HEIGHTS = { step: 0.1 };

export { HEIGHTS, STEPS };
