import React from 'react';

// Three
import { Drei } from 'arm/three';

// Partials
import { Hose, Mounts } from 'arm/trial/home/workspace/stage/scene/arm/context';

// Partials
import { Motor } from './motor';

// Materials
import { MATERIAL } from 'arm/trial/home/workspace/stage/scene/materials';

// Constants
import { LINK } from 'arm/trial/home/workspace/context';
import { MOTORS, QUARTER } from './constants';

/** Elbow, its motor housing, and the tapered forearm, in the elbow's frame. */
const Fore: React.FunctionComponent = () => {
  return (
    <group>
      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.body}
        position-x={0.08}
        rotation-z={QUARTER}
      >
        <cylinderGeometry args={[0.13, 0.13, 0.32, 40]} />
      </mesh>

      <Drei.RoundedBox
        castShadow
        receiveShadow
        args={[0.26, 0.23, 0.3]}
        material={MATERIAL.body}
        position={[0, 0.03, -0.15]}
        radius={0.045}
      />
      {MOTORS.map((x) => {
        return <Motor key={x} x={x} />;
      })}
      {/* A cylinder's top is its +y end, which this turns to face the wrist. */}
      <mesh
        castShadow
        receiveShadow
        material={MATERIAL.body}
        position-z={LINK.fore / 2}
        rotation-x={QUARTER}
      >
        <cylinderGeometry args={[0.07, 0.105, LINK.fore - 0.2, 32]} />
      </mesh>

      <Hose link='fore' />

      <Mounts link='fore' />
    </group>
  );
};

export { Fore };
