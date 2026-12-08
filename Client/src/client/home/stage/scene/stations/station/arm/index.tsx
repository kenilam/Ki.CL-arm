import React from 'react';

import { useHomeContext } from 'arm/client/home/context';

import * as Drawn from 'arm/client/home/stage/scene/arm';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

import { Stripe } from './stripe';
import { useEase } from './use-ease';
import { usePress } from './use-press';
import { useStatus } from './use-status';

// The station's arm as telemetry has it: eased joints, the gripper light's state and what its sensors read; it's moved by dragging it (D121).
const Arm: React.FunctionComponent = () => {
  const { telemetry } = useHomeContext();
  const { station } = useStationContext();

  return (
    <group {...usePress()} userData={{ selection: station.arm }}>
      <Drawn.ArmProvider
        frames={useEase().frames}
        light={useStatus()}
        sensing={() => {
          return telemetry.current.get(station.arm)?.sensors ?? null;
        }}
      >
        <Drawn.Arm />
      </Drawn.ArmProvider>
      <Stripe />
    </group>
  );
};

export { Arm };
