import { sense } from 'arm/controller/sensors';
import { type Arm, say } from 'arm/controller/state';

/** Reads the sensors: anything seen that the plan didn't know of holds the arm. */
const watch = (arm: Arm) => {
  const known = new Set(arm.plan?.known);
  const seen = new Set<string>();

  sense(arm.drive.joints, arm.boxes).forEach((ids) => {
    return ids.forEach((id) => {
      return known.has(id) || seen.add(id);
    });
  });

  if (seen.size) {
    arm.state = 'held';
    arm.cause = 'sensor';
    say(arm, { type: 'held', arm: arm.id, cause: 'sensor', seen: [...seen] });
  }
};

export { watch };
