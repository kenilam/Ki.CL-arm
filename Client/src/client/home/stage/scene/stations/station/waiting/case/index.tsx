import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import {
  Case as Drawn,
  CaseProvider,
} from 'arm/client/home/stage/scene/context';
import {
  useSend,
  queued,
} from 'arm/client/home/stage/scene/stations/station/context';
import { useWaiting } from 'arm/client/home/stage/scene/stations/station/waiting/use-waiting';

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { targets } = useHomeContext();
  const waiting = useWaiting().find(({ own }) => {
    return own.id === id;
  });
  const { onClick, onPointerOut, onPointerOver } = useSend({ id });

  if (!waiting) {
    return null;
  }

  return (
    <CaseProvider
      glow={() => {
        return queued({ id, targets });
      }}
      own={waiting.own}
      pose={() => {
        return waiting.pose;
      }}
    >
      <group
        onClick={onClick}
        onPointerOut={onPointerOut}
        onPointerOver={onPointerOver}
      >
        <Drawn />
      </group>
    </CaseProvider>
  );
};

export { Case };
