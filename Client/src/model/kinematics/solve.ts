import type { Joints, Point } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import * as solvers from 'arm/model/solvers';

const solve = (target: Point, grip: number, facing: number): Joints | null => {
  const values = solvers.solve({
    description: arm.MODEL,
    target: { at: target, facing },
  });

  if (!values) {
    return null;
  }

  const [yaw, shoulder, elbow, wrist, roll] = values;

  return { yaw, shoulder, elbow, wrist, roll, grip };
};

export { solve };
