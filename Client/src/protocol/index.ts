/*
 * The wire between a station and its arm. The station plans in pad poses and
 * case ids; the arm's controller turns those into joint motion on its own.
 * Nothing here depends on the scene, so a station built on it could drive a
 * controller beside it or, with remote mode, one on a real arm.
 */
export type { Command } from './commands';
export type {
  Box,
  Obstacle,
  Placement,
  Point,
  Pose,
  Quaternion,
  Shape,
  Solids,
  Spot,
  Walking,
} from './geometry';
export type { Joints } from './joints';
export type { Link } from './link';
export type { Ease, Instruction, Plan } from './plan';
export type { Report, State, Telemetry } from './reports';
