import type { Drive } from 'arm/controller/servo';
import * as arm from 'arm/model/arm';
import { JOINTS } from 'arm/policy/joints';

/** A tick of the rules arm's move as the policy's numbers: each joint's change of speed over the most it may make in a tick (D377), and −2 where it lets go, which shuts an open valve, and otherwise 0, which leaves the valve as it is (D376). */
const numbers = ({
  from,
  to,
  change,
  released,
}: {
  from: Drive;
  to: Drive;
  change: number[];
  released: boolean;
}) => {
  const [before, after] = [from.joints, to.joints].map(arm.values);

  return [
    ...JOINTS.map(({ most }, index) => {
      return (after[index] - before[index] - change[index]) / most;
    }),
    released ? -2 : 0,
  ];
};

export { numbers };
