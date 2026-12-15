import React from 'react';

import { Drei } from 'arm/three';

import { QUARTER } from 'arm/trial/home/workspace/stage/scene/arm/gripper/constants';

type Props = Pick<React.ComponentProps<typeof Drei.Instance>, 'position'>;

const Hole: React.FunctionComponent<Props> = ({ position }) => {
  return <Drei.Instance position={position} rotation-x={-QUARTER} />;
};

export { Hole };
