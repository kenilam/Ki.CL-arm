import React from 'react';

import type { Case as Spec } from 'arm/station/spec';

import { useFloorContext } from 'arm/client/home/context';

import {
  Case as Drawn,
  CaseProvider,
} from 'arm/client/home/stage/scene/context';
import { useSend } from 'arm/client/home/stage/scene/stations/station/context';
import * as glow from 'arm/client/home/stage/scene/stations/station/glow';
import { useWaiting } from 'arm/client/home/stage/scene/stations/station/waiting/use-waiting';

const Case: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const { targets } = useFloorContext();
  const waiting = useWaiting().find(({ own }) => {
    return own.id === id;
  });
  const { hover, leave, send } = useSend({ id });

  if (!waiting) {
    return null;
  }

  return (
    <CaseProvider
      glow={() => {
        return glow.queued({ id, targets });
      }}
      own={waiting.own}
      pose={() => {
        return waiting.pose;
      }}
    >
      <group onClick={send} onPointerOut={leave} onPointerOver={hover}>
        <Drawn />
      </group>
    </CaseProvider>
  );
};

export { Case };
