import React from 'react';

import type { Rider as Spec } from 'arm/station/events';

import * as Case from 'arm/client/home/stage/scene/case';

import { useRider } from './use-rider';

const Rider: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { spec, pose } = useRider({ id });

  return spec ? <Case.None {...spec} pose={pose} /> : null;
};

export { Rider };
