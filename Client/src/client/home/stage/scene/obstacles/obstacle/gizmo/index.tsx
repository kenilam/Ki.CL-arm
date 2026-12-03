import React, { useMemo, useRef } from 'react';

import { Drei, THREE } from 'arm/three';

import { AXIS_COLORS, useFloorContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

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
      axisColors={[AXIS_COLORS.x, AXIS_COLORS.y, AXIS_COLORS.z]}
      disableRotations
      disableScaling
      disableSliders
      fixed
      matrix={matrix}
      renderOrder={2}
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
