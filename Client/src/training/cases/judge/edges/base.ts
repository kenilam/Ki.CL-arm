import { NUMBERS, yawed } from 'arm/policy';
import type { Given } from 'arm/policy/judge';
import type { Placement } from 'arm/protocol';

const TICK = NUMBERS.steps * NUMBERS.tick;

/** Either side of a bar: `in` where it holds, `out` past it. */
const SIDES = [
  { name: 'in', by: -1 },
  { name: 'out', by: 1 },
];

/** A case 60 by 40 by 35 cm whose spot is level at 1.4 m out, turned 30°. */
const SPOT = {
  at: { x: 0, y: 0.2, z: 1.4 },
  size: [0.6, 0.4, 0.35] as [number, number, number],
  yaw: Math.PI / 6,
};
const SET: Placement = {
  id: 'c1',
  size: SPOT.size,
  at: SPOT.at,
  quaternion: yawed(SPOT.yaw),
};

/** The pad facing down, 6 cm above the case's top. */
const PAD = {
  at: { x: 0, y: 0.46, z: 1.4 },
  quaternion: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
};

/** The case let go at its spot, resting, the pad clear of it and the valve shut, which is done; `reading` and `judged` change it. */
const settled = ({
  reading = {},
  judged = {},
  ...change
}: Partial<Omit<Given, 'reading' | 'judged'>> & {
  reading?: Partial<Given['reading']>;
  judged?: Partial<Given['judged']>;
} = {}): Given => {
  return {
    reading: {
      pad: PAD,
      holding: null,
      goal: SET,
      contacts: [],
      sensors: [],
      ...reading,
    },
    goal: { stage: 'case', case: 'c1', spot: SPOT, known: ['o1'] },
    open: false,
    event: null,
    judged: {
      seconds: 6,
      best: 0,
      since: 5,
      picked: { x: 1, y: 0.5, z: 1 },
      last: { pad: reading.pad ?? PAD, goal: reading.goal ?? SET },
      ...judged,
    },
    ...change,
  };
};

export { PAD, SET, settled, SIDES, SPOT, TICK };
