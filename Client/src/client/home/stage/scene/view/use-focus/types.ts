import type { THREE } from 'arm/three';

type Orbit = {
  maxDistance: number;
  minDistance: number;
  target: THREE.Vector3;
  update: () => void;
};

// Where the view goes: centred on `at`, turned to `heading`, and back far enough to fit a sphere of `radius`.
type Goal = {
  at: THREE.Vector3;
  heading: number;
  radius: number;
  zoom: number;
};

export type { Goal, Orbit };
