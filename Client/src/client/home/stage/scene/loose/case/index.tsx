import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import * as Drawn from 'arm/client/home/stage/scene/case';

const Case: React.FunctionComponent<Spec> = (spec) => {
  return (
    <Drawn.None
      {...spec}
      pose={() => {
        return { at: spec.at, yaw: spec.yaw };
      }}
    />
  );
};

export { Case };
