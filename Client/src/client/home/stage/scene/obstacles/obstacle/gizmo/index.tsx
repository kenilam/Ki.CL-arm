import React, { useMemo, useRef } from 'react';

import { Drei, THREE } from 'arm/three';

import { useFloorContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

// Red along x, green up y, blue along z, as 3D software draws them.
const COLORS: [string, string, string] = ['#ff2060', '#20df80', '#2080ff'];

// The selected obstacle's anchors: dragging one moves it along that axis only, never into anything (D69).
const Gizmo: React.FunctionComponent = () => {
  const { selected } = useFloorContext();
  const { box, centre, grab, move, release } = useObstacleContext();
  const fromRef = useRef<THREE.Vector3 | null>(null);
  const matrix = useMemo(() => {
    return box ? new THREE.Matrix4().setPosition(centre(box)) : null;
  }, [box, centre]);

  if (!box || !matrix || selected !== box.id) {
    return null;
  }

  return (
    <Drei.PivotControls
      autoTransform={false}
      axisColors={COLORS}
      depthTest={false}
      disableRotations
      disableScaling
      disableSliders
      fixed
      matrix={matrix}
      onDrag={(_, __, world) => {
        if (!fromRef.current) {
          return;
        }

        move(new THREE.Vector3().setFromMatrixPosition(world));
      }}
      onDragEnd={() => {
        fromRef.current = null;
        release();
      }}
      onDragStart={() => {
        fromRef.current = grab();
      }}
      scale={90}
      userData={{ anchor: true }}
    />
  );
};

export { Gizmo };
