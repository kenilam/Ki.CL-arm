import { sense } from 'arm/controller/sensors';
import { type Arm, say } from 'arm/controller/state';

/** Held by its sensors, the arm keeps reading them, and moves on the moment none sees anything its plan doesn't know. */
const clear = (arm: Arm) => {
  const known = new Set(arm.plan?.known);
  const seen = [...sense(arm.drive.joints, arm.boxes).values()].some((ids) => {
    return ids.some((id) => {
      return !known.has(id);
    });
  });

  if (seen) {
    return;
  }

  arm.state = 'running';
  say(arm, { type: 'resumed', arm: arm.id });
};

export { clear };
