const LIFT = 0.3;

const SECONDS = { settle: 0.5, move: 1, hold: 1, down: 0.5, rest: 2, step: 1 };

const STEP = 0.1;

const BAND = 1e-3;

/** How the cases' inputs are sampled from rules floors (D283, D284): each shipped preset built `builds` times and played `seconds` of floor time, every record within `window` seconds of an event kept, and one every `every` seconds of the rest. */
const SAMPLE = { builds: 3, seconds: 60, window: 0.25, every: 1 };

/** The cases each part is checked on (D269, D278, D288): `count` sampled inputs, `rays` for the rays' division, the spread of the noise added to the rules arm's moves as the policy's numbers, the share of suction's sampled cases whose vacuum number is drawn evenly from −1 to 1, the share of the limiter's, the observation's and the tick's held to the pad's speed after a stop (D368), and how far either side of each bar an edge case is set, in that bar's own unit, the judge's by unit: metres, radians and seconds; and the tick's chains (D351, D360): how many are kept, how many records in a row each runs over, and the share that start fresh. */
const CASES = {
  count: 1000,
  noise: 0.1,
  even: 0.5,
  slow: 0.5,
  edge: {
    clearance: 1e-4,
    vacuum: 1e-3,
    speed: 1e-4,
    brake: 1e-4,
    pad: 1e-4,
    band: 1e-4,
    distance: 1e-4,
    turn: 1e-4,
    time: 1e-3,
    flat: 1e-4,
    lift: 1e-4,
  },
  rays: 20,
  chains: { count: 50, length: 8, fresh: 0.5 },
};

const CELLS = {
  floors: 84,
  seconds: 60,
  presets: 10,
  first: 0,
  far: 0.3,
  near: 0.05,
};

const REPLAY = { cells: 3, at: [0.5, 1, 2] };

const RECIPES = {
  tries: 20,
  arms: { count: [1, 6], within: 8 },
  belts: { count: [1, 2], length: [2, 6] },
  pallets: { count: [1, 3] },
  obstacles: {
    within: 3.35,
    block: { count: [0, 2], side: [0.2, 1] },
    post: { count: [0, 2], across: [0.1, 0.3], height: [1, 2.5] },
    wall: {
      count: [0, 2],
      length: [0.5, 3],
      thickness: [0.1, 0.3],
      height: [0.5, 2],
    },
    cone: {
      count: [0, 2],
      sizes: [
        { radius: 0.15, height: 0.4 },
        { radius: 0.2, height: 0.7 },
        { radius: 0.35, height: 1 },
      ],
    },
  },
  walkers: { count: [0, 3], height: [1.4, 2], from: [2, 4] },
} as const;

export { BAND, CASES, CELLS, LIFT, RECIPES, REPLAY, SAMPLE, SECONDS, STEP };
