import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import * as Drawn from 'arm/client/home/stage/scene/case';

import { useCase } from './use-case';

const VARIANTS = { none: Drawn.None, queued: Drawn.Queued };

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { follow, highlight, handlers, pose, selection, spec } = useCase({
    id,
  });
  const Variant = VARIANTS[highlight];

  return spec ? (
    <group {...handlers} ref={follow} userData={{ selection }}>
      <Variant {...spec} pose={pose} />
    </group>
  ) : null;
};

export { Case };
