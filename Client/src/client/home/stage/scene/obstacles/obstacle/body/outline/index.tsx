import React from 'react';

import { Drei } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

import { useEdges } from './use-edges';

const GREEN = '#4ac290';

// How thick the outline is, in metres; the corners are balls as wide, so the edges join round.
const WIDTH = 0.05;

// The selected obstacle's edges, drawn over everything so the floor or what it stands against never hides them.
const Outline: React.FunctionComponent = () => {
  const { selected } = useFloorContext();
  const { box } = useObstacleContext();
  const { corners, edges } = useEdges(box);

  if (!box || selected !== box.id) {
    return null;
  }

  return (
    <group renderOrder={10}>
      <Drei.Line
        color={GREEN}
        depthTest={false}
        lineWidth={WIDTH}
        points={edges}
        segments
        worldUnits
      />
      {corners.map((at) => {
        return (
          <mesh key={at.join()} position={at} renderOrder={10}>
            <sphereGeometry args={[WIDTH / 2, 12, 8]} />
            <meshBasicMaterial color={GREEN} depthTest={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export { Outline };
