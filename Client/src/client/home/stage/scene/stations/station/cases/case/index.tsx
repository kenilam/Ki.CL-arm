import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { Case as Drawn, CaseProvider } from 'arm/client/home/stage/scene/case';

import { useCase } from './use-case';

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { glow, handlers, own, pose } = useCase({ id });

  return own ? (
    <CaseProvider glow={glow} own={own} pose={pose}>
      <group {...handlers}>
        <Drawn />
      </group>
    </CaseProvider>
  ) : null;
};

export { Case };
