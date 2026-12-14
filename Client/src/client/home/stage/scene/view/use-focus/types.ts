import type { Box } from 'arm/protocol';
import type { THREE } from 'arm/three';

type Orbit = {
  maxDistance: number;
  minDistance: number;
  target: THREE.Vector3;
  update: () => void;
};

// Where the view goes: turned to `heading`, and as near as `boxes` fit the room the panel leaves (D220).
type Goal = {
  boxes: Box[];
  heading: number;
};

export type { Goal, Orbit };
