import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';
import * as kinematics from 'arm/model/kinematics';

// Each link's frame with the arm at rest.
const FRAMES = {
  current: chain.frames({
    description: arm.MODEL,
    values: arm.values(kinematics.HOME),
  }),
};

export { FRAMES };
