import type { Box, Pose } from './geometry';
import type { Joints } from './joints';

type State = 'idle' | 'running' | 'held' | 'stopped';

/** Where the arm is, sent at a steady rate whether or not anything happened. */
type Telemetry = {
  type: 'telemetry';
  arm: string;
  /** Seconds since the controller booted. */
  at: number;
  state: State;
  /** The last plan accepted, kept through a reset; null before any. */
  revision: number | null;
  /** The instruction under way, or the count when the plan is done. */
  step: number;
  joints: Joints;
  pad: Pose;
  holding: string | null;
  /** The joints the controller asked for, when `joints` are what a physical arm or a simulator did instead; null for an arm that is its own model. */
  target: Joints | null;
  /** Each sensor's distance to the nearest thing in its reach, in metres, in the description's order; `Infinity` when nothing is. */
  sensors: number[];
};

/**
 * What an arm tells the hub. `progress` is one instruction finished; `held`
 * says why the arm stopped moving, with the obstacles its sensors saw that
 * the plan didn't know of, and the case on its pad then, which the policy may
 * have let go of.
 */
type Report =
  | Telemetry
  | { type: 'loaded'; arm: string; revision: number }
  | { type: 'rejected'; arm: string; revision: number; reason: string }
  | { type: 'progress'; arm: string; revision: number; step: number }
  | { type: 'done'; arm: string; revision: number }
  | {
      type: 'held';
      arm: string;
      cause: 'command' | 'sensor';
      seen: string[];
      holding: string | null;
    }
  | { type: 'resumed'; arm: string }
  | { type: 'stopped'; arm: string }
  | { type: 'reset'; arm: string }
  /** What the arm's perception sees in its cell, in its frame: cases by id, whatever else stands there, and the case on the pad. */
  | {
      type: 'seen';
      arm: string;
      cases: Box[];
      others: Box[];
      held: string | null;
    };

export type { Report, State, Telemetry };
