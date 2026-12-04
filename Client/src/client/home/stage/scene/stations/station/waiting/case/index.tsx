import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { Case as Drawn, CaseProvider } from 'arm/client/home/stage/scene/case';
import { useQueue } from 'arm/client/home/stage/scene/stations/station/context';
import { useWaiting } from 'arm/client/home/stage/scene/stations/station/waiting/use-waiting';

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const waiting = useWaiting().find(({ own }) => {
    return own.id === id;
  });
  const { glow, ...handlers } = useQueue({ id });

  if (!waiting) {
    return null;
  }

  return (
    <CaseProvider
      glow={glow}
      own={waiting.own}
      pose={() => {
        return waiting.pose;
      }}
    >
      <group {...handlers}>
        <Drawn />
      </group>
    </CaseProvider>
  );
};

export { Case };
