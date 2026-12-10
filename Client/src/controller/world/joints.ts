import * as arm from 'arm/model/arm';

import type { World } from './types';

const joints = ({ world: { data }, grip }: { world: World; grip: number }) => {
  return arm.joints({ values: Array.from(data.qpos), grip });
};

export { joints };
