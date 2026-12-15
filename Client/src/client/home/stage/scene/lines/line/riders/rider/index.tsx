import React from 'react';

import type { Rider as Spec } from 'arm/station/events';

import { Case } from 'arm/scene';

import { useRider } from './use-rider';

const Rider: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { spec, pose } = useRider({ id });

  return spec ? <Case.None {...spec} pose={pose} /> : null;
};

export { Rider };
