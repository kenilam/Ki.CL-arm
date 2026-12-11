import type { Arm } from 'arm/controller/state';

import { protect } from './protect';

/** The pad found nothing to press on where its case should be: the vacuum goes off, and it's a P0 (D176). */
const missed = (arm: Arm) => {
  arm.goal = { ...arm.goal, grip: 0 };
  arm.drive = { ...arm.drive, joints: { ...arm.drive.joints, grip: 0 } };
  protect(arm, 'missed', ['missed']);
};

export { missed };
