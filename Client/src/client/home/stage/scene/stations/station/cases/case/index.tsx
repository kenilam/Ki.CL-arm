import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { Case as Drawn } from 'arm/client/home/stage/scene/case';

import { useCase } from './use-case';

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { glow, handlers, pose, spec } = useCase({ id });

  return spec ? (
    <group {...handlers}>
      <Drawn glow={glow} spec={spec} pose={pose} />
    </group>
  ) : null;
};

export { Case };
