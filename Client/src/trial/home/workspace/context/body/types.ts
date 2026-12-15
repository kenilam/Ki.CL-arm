import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import type { shape } from './shape';

type Carried = { size: [number, number, number]; yaw: number; offset: Point };

type Capsule = { from: Point; to: Point; radius: number };

type Shape = ReturnType<typeof shape>;

export type { Capsule, Carried, Shape };
