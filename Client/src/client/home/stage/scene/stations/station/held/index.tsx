import React from 'react';

import * as Case from 'arm/client/home/stage/scene/case';

import { useHeld } from './use-held';

const Held: React.FunctionComponent = () => {
  const { holding, pose } = useHeld();

  return holding ? (
    <Case.Queued {...holding} key={holding.id} pose={pose} />
  ) : null;
};

export { Held };
