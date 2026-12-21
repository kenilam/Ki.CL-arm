import * as arm from 'arm/model/arm';
import { NUMBERS } from 'arm/policy';
import { JOINTS, SECONDS } from 'arm/policy/joints';
import { noise } from 'arm/training/cases/noise';
import type { Sample } from 'arm/training/cases/sample';
import { CASES } from 'arm/training/constants';

const DRAW = NUMBERS.tool.draw * SECONDS;

const numbers = ({ drive, next }: Sample) => {
  const [from, to] = [drive.joints, next.joints].map(arm.values);
  const speeds = arm.values(drive.velocity);
  const drawn = (next.joints.grip - drive.joints.grip) / DRAW;

  return [
    ...JOINTS.map(({ most }, index) => {
      return (
        (to[index] - from[index] - speeds[index] * SECONDS) / most +
        noise(CASES.noise)
      );
    }),
    Math.random() < CASES.even
      ? 2 * Math.random() - 1
      : drawn + noise(CASES.noise),
  ];
};

export { DRAW, numbers };
