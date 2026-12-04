import React, { useMemo } from 'react';

import * as arm from 'arm/model/arm';
import * as matrix from 'arm/model/description/chain/matrix';

import { THREE } from 'arm/three';

import { identify } from 'arm/client/home/stage/scene/stations/station/arm/links/link/meshes/visuals/identify';

import { Geometry } from './geometry';

const Visual: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const found = arm.MODEL.links
    .flatMap(({ name, visual }) => {
      return visual.map((one) => {
        return { name, visual: one };
      });
    })
    .find((one) => {
      return identify(one) === id;
    })?.visual;
  const material = useMemo(() => {
    const [r, g, b] = found?.color ?? [0.5, 0.5, 0.5];

    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(r, g, b),
      metalness: 0.15,
      roughness: 0.45,
    });
  }, [found]);
  const placed = useMemo(() => {
    return found
      ? new THREE.Matrix4().set(
          ...(matrix.place(found.origin) as Parameters<THREE.Matrix4['set']>)
        )
      : null;
  }, [found]);

  return found && placed ? (
    <group matrix={placed} matrixAutoUpdate={false}>
      <mesh
        castShadow
        material={material}
        receiveShadow
        rotation-x={found.type === 'cylinder' ? Math.PI / 2 : 0}
      >
        <Geometry visual={found} />
      </mesh>
    </group>
  ) : null;
};

export { Visual };
