// A quarter step off the round numbers, so no ray runs down a box's edge, where 32-bit and 64-bit floats can each pick a different side.
const GRID = { start: -1.975, step: 0.1, count: 41, from: 5 };

const LIFT = 0.3;

const SECONDS = { settle: 0.5, move: 1, hold: 1, down: 0.5, rest: 2, step: 1 };

const STEP = 0.1;

const BAND = 1e-3;

export { BAND, GRID, LIFT, SECONDS, STEP };
