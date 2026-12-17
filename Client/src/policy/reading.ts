import type { Placement, Point, Quaternion } from 'arm/protocol';
import type { Side } from 'arm/physics';

/**
 * The arm's world as the controller reads it for the policy's parts every
 * 32 ms, in plain numbers in the arm's own frame (D267): each joint's angle
 * and speed, the pad's place and turn, the vacuum, the case it holds, the
 * goal's case where it stands, each sensor's rays and what they saw, the
 * height under each height ray (D272), and every contact by what each side
 * is (D282).
 */
type Reading = {
  joints: number[];
  speeds: number[];
  pad: { at: Point; quaternion: Quaternion };
  vacuum: number;
  holding: string | null;
  goal: Placement | null;
  sensors: { distances: number[]; seen: string[] }[];
  heights: number[];
  contacts: Side[][];
};

export type { Reading };
