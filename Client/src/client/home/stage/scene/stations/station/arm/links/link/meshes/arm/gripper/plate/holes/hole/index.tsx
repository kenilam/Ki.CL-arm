import React from 'react';

import { Drei } from 'arm/three';

import { QUARTER } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/arm/constants';

const Hole: React.FunctionComponent<
  Pick<React.ComponentProps<typeof Drei.Instance>, 'position'>
> = ({ position }) => {
  return <Drei.Instance position={position} rotation-x={-QUARTER} />;
};

export { Hole };
