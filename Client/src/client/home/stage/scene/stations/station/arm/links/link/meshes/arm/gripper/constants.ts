import {
  GRIPPER,
  LINK,
} from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

// The housing runs from under the flange to just above the pad.
const TOP = 0.08 + GRIPPER.flange;
const HEIGHT = LINK.hand - GRIPPER.pad - TOP;
const MIDDLE = TOP + HEIGHT / 2;

const FACE = GRIPPER.depth / 2;

export { FACE, HEIGHT, MIDDLE, TOP };
