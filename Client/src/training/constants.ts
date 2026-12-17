const LIFT = 0.3;

const SECONDS = { settle: 0.5, move: 1, hold: 1, down: 0.5, rest: 2, step: 1 };

const STEP = 0.1;

const BAND = 1e-3;

/** How the cases' inputs are sampled from rules floors (D283, D284): each shipped preset built `builds` times and played `seconds` of floor time, every record within `window` seconds of an event kept, and one every `every` seconds of the rest. */
const SAMPLE = { builds: 3, seconds: 60, window: 0.25, every: 1 };

export { BAND, LIFT, SAMPLE, SECONDS, STEP };
