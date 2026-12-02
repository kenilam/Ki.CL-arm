import React from 'react';

import * as kinematics from 'arm/model/kinematics';

import { useFloorContext } from 'arm/client/home/context';

import {
  Case as Drawn,
  CaseProvider,
} from 'arm/client/home/stage/scene/context';
import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// Under the pad as the arm is drawn this frame, not as last reported, so it never runs ahead of the gripper.
const Held: React.FunctionComponent = () => {
  const { cells, drawn } = useFloorContext();
  const { station } = useStationContext();
  const holding = cells.current.get(station.arm)?.holding;

  const pose = () => {
    const joints = drawn.current.get(station.arm);
    const held = cells.current.get(station.arm)?.holding;

    if (!joints || !held) {
      return null;
    }

    const pad = kinematics.forward(joints);

    return {
      at: { x: pad.x, y: pad.y - held.size[1] / 2, z: pad.z },
      yaw: kinematics.bearing(joints),
    };
  };

  return holding ? (
    <CaseProvider
      glow={() => {
        return 'queued';
      }}
      key={holding.id}
      own={holding}
      pose={pose}
    >
      <Drawn />
    </CaseProvider>
  ) : null;
};

export { Held };
