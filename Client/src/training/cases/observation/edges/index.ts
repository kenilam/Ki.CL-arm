import { yawed } from 'arm/policy';
import { JOINTS } from 'arm/policy/joints';

import { CASE, resting, SPOT, working } from './base';
import { flat } from './flat';

/**
 * The cases at the observation's edges (D269): going back to rest from the
 * rest pose, carrying a case to its spot, with the spot or the case missing
 * (D300), every limited joint at its lower and its upper limit, the case
 * turned a half turn, and the directions just either side of having a
 * heading (D298).
 */
const edges = () => {
  const rest = resting();
  const limits = (side: 'lower' | 'upper') => {
    return {
      ...rest,
      reading: {
        ...rest.reading,
        joints: JOINTS.map((joint, index) => {
          return Number.isFinite(joint[side])
            ? joint[side]
            : rest.reading.joints[index];
        }),
      },
    };
  };

  return [
    { name: 'rest', input: rest },
    {
      name: 'carrying',
      input: working({ rest, stage: 'carrying', box: CASE, spot: SPOT }),
    },
    {
      name: 'no-spot',
      input: working({ rest, stage: 'carrying', box: CASE, spot: null }),
    },
    {
      name: 'no-case',
      input: working({ rest, stage: 'case', box: null, spot: SPOT }),
    },
    { name: 'lower-limits', input: limits('lower') },
    { name: 'upper-limits', input: limits('upper') },
    {
      name: 'half-turn',
      input: working({
        rest,
        stage: 'carrying',
        box: { ...CASE, quaternion: yawed(0.4 + Math.PI) },
        spot: { ...SPOT, yaw: SPOT.yaw + Math.PI },
      }),
    },
    ...flat(rest),
  ];
};

export { edges };
