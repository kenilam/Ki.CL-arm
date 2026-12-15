import { createContext } from 'react';

import type * as matrix from 'arm/model/description/chain/matrix';

import type { THREE } from 'arm/three';

// What whoever draws the arm hands in: each link's frame as it is now, the gripper light's material, and what each sensor reads, in the model's order, read every frame.
type Value = {
  frames: { current: Record<string, matrix.Matrix> };
  light: THREE.Material;
  sensing: () => readonly number[] | null;
};

const Context = createContext<Value | null>(null);

export { Context, type Value };
