import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import type { Case } from 'arm/trial/home/workspace/context/spec';
import { extent } from 'arm/trial/home/workspace/context/world';

const top = (one: Case): Point => {
  return { ...one.at, y: extent(one).max.y };
};

export { top };
