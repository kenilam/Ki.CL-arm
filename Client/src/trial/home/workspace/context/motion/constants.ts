const SAMPLE = 0.03;

const CLEARANCE = 0.2;

const HEADROOM = 0.02;

/**
 * Share of a swing by which the pad has finished turning to its new heading:
 * early, high above everything, so it's square well before it comes down.
 */
const TURNED = 0.4;

const RISE = 0.1;

const LINE = { fast: 1, near: 0.25, slow: 0.06, swing: 0.9 };

const TUCKS = [null, 1, 0.8, 0.7] as const;

export { CLEARANCE, HEADROOM, LINE, RISE, SAMPLE, TUCKS, TURNED };
