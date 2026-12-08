import React from 'react';

import * as Case from 'arm/client/home/stage/scene/case';

import { useHeld } from './use-held';

const Held: React.FunctionComponent = () => {
  const { holding, pose, selection } = useHeld();

  // The case in the grip is outlined with its arm (D125).
  return holding ? (
    <group userData={{ selection }}>
      <Case.Queued {...holding} key={holding.id} pose={pose} />
    </group>
  ) : null;
};

export { Held };
