const LIFT = 0.3;

const SECONDS = { settle: 0.5, move: 1, hold: 1, down: 0.5, rest: 2, step: 1 };

const STEP = 0.1;

const BAND = 1e-3;

/** How the cases' inputs are sampled from rules floors (D283, D284): each shipped preset built `builds` times and played `seconds` of floor time, every record within `window` seconds of an event kept, and one every `every` seconds of the rest. */
const SAMPLE = { builds: 3, seconds: 60, window: 0.25, every: 1 };

/** The cases each part is checked on (D269, D278, D288): `count` sampled inputs, `rays` for the rays' division, the spread of the noise added to the rules arm's moves as the policy's numbers, the share of suction's sampled cases whose vacuum number is drawn evenly from −1 to 1, the share of the limiter's held to the pad's speed after a stop, and how far either side of each bar an edge case is set, in that bar's own unit, the judge's by unit: metres, radians and seconds. */
const CASES = {
  count: 1000,
  noise: 0.1,
  even: 0.5,
  slow: 0.5,
  edge: {
    clearance: 1e-4,
    vacuum: 1e-3,
    accel: 1e-4,
    brake: 1e-4,
    pad: 1e-4,
    band: 1e-4,
    distance: 1e-4,
    turn: 1e-4,
    time: 1e-3,
    flat: 1e-4,
  },
  rays: 20,
};

export { BAND, CASES, LIFT, SAMPLE, SECONDS, STEP };
