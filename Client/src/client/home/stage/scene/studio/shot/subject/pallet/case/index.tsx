import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import * as Drawn from 'arm/client/home/stage/scene/case';

import { usePileContext } from 'arm/client/home/stage/scene/studio/shot/subject/pallet/context';

// Each case stands where the pile puts it.
const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const spec = usePileContext().cases.find((one) => {
    return one.id === id;
  });

  return spec ? (
    <Drawn.None
      {...spec}
      pose={() => {
        return { at: spec.at, yaw: spec.yaw };
      }}
    />
  ) : null;
};

export { Case };
