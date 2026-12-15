import * as arm from 'arm/model/arm';
import * as solver from 'arm/model/solvers/arm';

const LINK = solver.lengths({ description: arm.MODEL });

// The parts were measured from the floor, and the turret's frame sits on the yaw joint above it.
const YAW =
  arm.MODEL.joints.find(({ name }) => {
    return name === 'yaw';
  })?.origin.xyz[2] ?? 0;

const SIDE = 0.17;

const GRIPPER = {
  depth: 0.18,
  flange: 0.08,
  pad: 0.04,
  width: 0.26,
};

const PLATE = {
  columns: 5,
  rows: 3,
};

const QUARTER = Math.PI / 2;

export { GRIPPER, LINK, PLATE, QUARTER, SIDE, YAW };
