/** How often the hub runs its stations, in milliseconds. */
const WAKE = 1000 / 30;

/** The most time one wake runs the floor for, in seconds: one wake's worth. */
const FRAME = WAKE / 1000;

export { FRAME, WAKE };
