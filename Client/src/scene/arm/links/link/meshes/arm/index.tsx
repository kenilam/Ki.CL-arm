import React from 'react';

import type { Description } from 'arm/model/description';

import { Fore } from './fore';
import { Gripper } from './gripper';
import { Pedestal } from './pedestal';
import { Turret } from './turret';
import { Upper } from './upper';
import { Wrist } from './wrist';

type Spec = Description['links'][number];

// The parts are drawn with y up and each link along z; a URDF link runs along X with Z up.
const AXES = [0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1];

const PARTS: Record<string, React.ReactElement> = {
  base: <Pedestal />,
  turret: <Turret />,
  upper: <Upper />,
  fore: <Fore />,
  hand: <Wrist />,
  gripper: <Gripper />,
};

const Arm: React.FunctionComponent<Pick<Spec, 'name'>> = ({ name }) => {
  return Object.hasOwn(PARTS, name) ? (
    <group
      matrixAutoUpdate={false}
      onUpdate={(group) => {
        group.matrix.set(...(AXES as Parameters<typeof group.matrix.set>));
      }}
    >
      {PARTS[name]}
    </group>
  ) : null;
};

export { Arm };
