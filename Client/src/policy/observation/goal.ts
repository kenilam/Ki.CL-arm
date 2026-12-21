import { axes } from 'arm/policy/axes';
import { NUMBERS } from 'arm/policy/numbers';
import { link } from 'arm/policy/vectors';
import type { Point } from 'arm/protocol';

import { heading, turned } from './heading';
import { placed } from './own';
import type { Given } from './types';

const STAGES = ['case', 'carrying', 'rest'] as const;

/**
 * The goal (D268), 24 numbers: the stage as three flags, then the case, its
 * spot and the rest pose, each place relative to the pad and each turn
 * against the pad's heading (D298), with the case's sizes over the
 * housing's long side (D299). A case or spot that's missing reads as zeros
 * (D300). Last, how far the case's centre is from its spot's, each part
 * over 5 cm and held to −1..1, zeros without both (D384).
 */
const goal = ({
  reading: { pad, goal: box },
  goal: { stage, spot },
}: Pick<Given, 'reading' | 'goal'>) => {
  const facing = heading(link(pad.quaternion, NUMBERS.tool.across));
  const from = (at: Point) => {
    return placed({
      x: at.x - pad.at.x,
      y: at.y - pad.at.y,
      z: at.z - pad.at.z,
    });
  };
  const against = (yaw: number) => {
    return turned(yaw - facing);
  };
  const { size, offset } = NUMBERS.observation;

  return [
    ...STAGES.map((one) => {
      return Number(one === stage);
    }),
    ...(box
      ? [
          ...from(box.at),
          ...against(heading(axes(box.quaternion)[0])),
          ...box.size.map((side) => {
            return side / size;
          }),
        ]
      : Array(8).fill(0)),
    ...(spot ? [...from(spot.at), ...against(spot.yaw)] : Array(5).fill(0)),
    ...from(NUMBERS.rest.at),
    ...against(heading(NUMBERS.rest.across)),
    ...(box && spot
      ? (['x', 'y', 'z'] as const).map((axis) => {
          return Math.max(
            -1,
            Math.min(1, (spot.at[axis] - box.at[axis]) / offset)
          );
        })
      : Array(3).fill(0)),
  ];
};

export { goal };
