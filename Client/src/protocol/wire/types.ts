import type { Command } from 'arm/protocol/commands';
import type { Box } from 'arm/protocol/geometry';
import type { Report } from 'arm/protocol/reports';

/** What is physically around an arm: the obstacles its sensors would meet, and the cases and pallets in its cell for a simulator that stages them. */
type Scene = {
  type: 'scene';
  arm: string;
  boxes: Box[];
  cases?: Box[];
  pallets?: Box[];
  belts?: Box[];
};

/** Everything that goes from the hub to the arms over one socket. */
type ToArm = Command | Scene;

type Cause = Extract<Report, { type: 'held' }>['cause'];

export type { Cause, Scene, ToArm };
