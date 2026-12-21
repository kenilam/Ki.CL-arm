import * as arm from 'arm/model/arm';
import { NUMBERS } from 'arm/policy';
import { JOINTS, SECONDS } from 'arm/policy/joints';
import { noise } from 'arm/training/cases/noise';
import type { Sample } from 'arm/training/cases/sample';
import { CASES } from 'arm/training/constants';

const DRAW = NUMBERS.tool.draw * SECONDS;

/** The rules arm's moves as the policy's numbers with noise (D377), the vacuum's less the valve's +1 or −1 at the record (D376). */
const numbers = ({ reading, drive, next }: Sample) => {
  const [from, to] = [drive.joints, next.joints].map(arm.values);
  const speeds = arm.values(drive.velocity);
  const drawn = (next.joints.grip - drive.joints.grip) / DRAW;
  const valve = reading.vacuum > 0 ? 1 : -1;

  return [
    ...JOINTS.map(({ most }, index) => {
      return (
        (to[index] - from[index] - speeds[index] * SECONDS) / most +
        noise(CASES.noise)
      );
    }),
    (Math.random() < CASES.even
      ? 2 * Math.random() - 1
      : drawn + noise(CASES.noise)) - valve,
  ];
};

export { DRAW, numbers };
