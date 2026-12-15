import React from 'react';

import { childCentre } from 'arm/grid/child';

import * as Drawn from 'arm/scene';

import { FLOOR } from 'arm/preview/floor';

// Each case stands where its pile puts it, from the middle of its pallet.
const Case: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const target = FLOOR.pallets.find(({ cases }) => {
    return cases.some((one) => {
      return one.id === id;
    });
  });
  const spec = target?.cases.find((one) => {
    return one.id === id;
  });

  if (!target || !spec) {
    return null;
  }

  const at = childCentre(target.at);

  return (
    <Drawn.Case.None
      {...spec}
      pose={() => {
        return {
          at: { x: spec.at.x + at.x, y: spec.at.y, z: spec.at.z + at.z },
          yaw: spec.yaw,
        };
      }}
    />
  );
};

export { Case };
