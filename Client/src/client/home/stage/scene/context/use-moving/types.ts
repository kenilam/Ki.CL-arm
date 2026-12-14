import type { THREE } from 'arm/three';
import type * as structures from 'arm/hub/structure';

import type { Kind } from 'arm/client/home/kinds';

// `unit` is what moves with it (D125); a pallet takes nothing. `press` is where on screen the pointer pressed it, to tell a drag from a click.
type Moving = {
  kind: Kind;
  id: string;
  unit: ReturnType<typeof structures.unit>;
  from: THREE.Vector3;
  at: THREE.Vector3;
  grip: THREE.Vector3;
  press: { clientX: number; clientY: number };
  state: 'held' | 'sent' | 'back';
};

type Ref = { current: Moving | null };

export type { Moving, Ref };
