import React from 'react';

import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import { Drei } from 'arm/three';

import { corners } from 'arm/client/home/stage/scene/stations/station/hex/corners';

const Slot: React.FunctionComponent<{ side: Side }> = ({ side }) => {
  const [x, , z] = layout.slot(side);
  const points = corners({
    radius: layout.FINE / (Math.sqrt(3) / 2),
    at: { x, z },
    lift: 0.002,
  });

  return <Drei.Line color='#c9c4b8' lineWidth={1} points={points} />;
};

export { Slot };
