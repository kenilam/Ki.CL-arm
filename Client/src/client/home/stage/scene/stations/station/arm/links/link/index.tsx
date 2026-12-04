import React, { useRef } from 'react';

import * as arm from 'arm/model/arm';
import type { Description } from 'arm/model/description';

import { Fiber, type THREE } from 'arm/three';

import { useArmContext } from 'arm/client/home/stage/scene/stations/station/arm/context';
import { Meshes } from './meshes';
import { Sensors } from './sensors';

type Spec = Description['links'][number];

const Link: React.FunctionComponent<Pick<Spec, 'name'>> = ({ name }) => {
  const { frames } = useArmContext();
  const group = useRef<THREE.Group>(null);
  const link = arm.MODEL.links.find((one) => {
    return one.name === name;
  });

  Fiber.useFrame(() => {
    const frame = frames.current[name];

    if (!group.current || !frame) {
      return;
    }

    group.current.matrix.set(...(frame as Parameters<THREE.Matrix4['set']>));
  });

  return link ? (
    <group matrixAutoUpdate={false} ref={group}>
      <Meshes name={name} />
      <Sensors name={name} />
    </group>
  ) : null;
};

export { Link };
