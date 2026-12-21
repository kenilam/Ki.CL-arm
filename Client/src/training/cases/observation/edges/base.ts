import { yawed } from 'arm/policy';
import type { Given } from 'arm/policy/observation';
import type { Placement } from 'arm/protocol';
import { posed } from 'arm/training/cases/posed';

/** A case 56 by 30 by 28 cm 1.5 m out, turned 0.4 rad. */
const CASE: Placement = {
  id: 'c1',
  size: [0.56, 0.3, 0.28],
  at: { x: 0.2, y: 0.3, z: 1.5 },
  quaternion: yawed(0.4),
};

const SPOT = { at: { x: 1, y: 0.2, z: 1 }, size: CASE.size, yaw: -0.3 };

/** The arm at its rest pose going back to rest at full speed, its last action a small move of every joint with the valve shut. */
const resting = (): Given => {
  const reading = posed();

  return {
    reading: { ...reading, holding: null, goal: null },
    goal: { stage: 'rest', spot: null },
    slow: false,
    last: { change: [0.01, -0.02, 0.03, -0.04, 0.05], vacuum: -1 },
  };
};

/** `rest` working toward `stage` with `box` held, while carrying, and `spot` its spot. */
const working = ({
  rest,
  stage,
  box,
  spot,
}: {
  rest: Given;
  stage: Given['goal']['stage'];
  box: Placement | null;
  spot: Given['goal']['spot'];
}): Given => {
  const held = stage === 'carrying' && box ? box.id : null;

  return {
    ...rest,
    reading: {
      ...rest.reading,
      vacuum: Number(held !== null),
      holding: held,
      goal: box,
    },
    goal: { stage, spot },
  };
};

export { CASE, resting, SPOT, working };
