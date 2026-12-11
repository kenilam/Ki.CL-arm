/** How often the hub runs its stations, in milliseconds. */
const WAKE = 1000 / 30;

/** The most time one wake runs the floor for, in seconds: one wake's worth. */
const FRAME = WAKE / 1000;

export { FRAME, WAKE };

/** The load, a tick's share of a wake, over which the floor waits more units, under which it tries one more, and the load it aims for as it drops the cap (D187). */
const OVER = 0.9;
const UNDER = 0.6;
const AIM = 0.8;

/** The seconds the load stays over before the cap drops, and under before it first grows; a grown cap is on trial for `TRIAL` seconds (D187). */
const SHED = 3;
const GROW = 5;
const TRIAL = 10;

export { AIM, GROW, OVER, SHED, TRIAL, UNDER };
