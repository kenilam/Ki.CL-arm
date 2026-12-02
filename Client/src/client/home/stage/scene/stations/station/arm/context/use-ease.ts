import { useRef } from 'react';

import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';
import type * as matrix from 'arm/model/description/chain/matrix';
import * as kinematics from 'arm/model/kinematics';

import { Fiber } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// How fast the drawn arm closes on its last telemetry, per second.
const CATCH = 30;

const REST = arm.values(kinematics.HOME);
const RESTING = chain.frames({ description: arm.MODEL, values: REST });

// Telemetry comes from another thread at its own rate, so each joint eases toward the last report rather than jumping.
const useEase = () => {
  const { drawn, telemetry } = useFloorContext();
  const { station } = useStationContext();
  const values = useRef(REST);
  const frames = useRef<Record<string, matrix.Matrix>>(RESTING);

  Fiber.useFrame((_, delta) => {
    const latest = telemetry.current.get(station.arm)?.joints;

    if (!latest) {
      return;
    }

    const share = Math.min(1, delta * CATCH);
    const target = arm.values(latest);

    values.current = values.current.map((value, index) => {
      return value + (target[index] - value) * share;
    });
    frames.current = chain.frames({
      description: arm.MODEL,
      values: values.current,
    });
    drawn.current.set(
      station.arm,
      arm.joints({ values: values.current, grip: latest.grip })
    );
  }, -1);

  return { frames };
};

export { useEase };
