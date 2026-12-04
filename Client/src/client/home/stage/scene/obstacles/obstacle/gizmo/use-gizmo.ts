import { useMemo, useRef } from 'react';

import type React from 'react';

import { type Drei, THREE } from 'arm/three';

type Pivot = React.ComponentProps<typeof Drei.PivotControls>;

import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

const useGizmo = () => {
  const { selected } = useHomeContext();
  const { box, centre, grab, move, release } = useObstacleContext();
  const fromRef = useRef<THREE.Vector3 | null>(null);
  const matrix = useMemo(() => {
    return box ? new THREE.Matrix4().setPosition(centre(box)) : null;
  }, [box, centre]);

  return {
    shown: !!box && !!matrix && selected === box.id,
    matrix,
    onDrag: ((_: unknown, __: unknown, world: THREE.Matrix4) => {
      if (!fromRef.current) {
        return;
      }

      move(new THREE.Vector3().setFromMatrixPosition(world));
    }) satisfies Pivot['onDrag'],
    onDragEnd: (() => {
      fromRef.current = null;
      release();
    }) satisfies Pivot['onDragEnd'],
    onDragStart: (() => {
      fromRef.current = grab();
    }) satisfies Pivot['onDragStart'],
  };
};

export { useGizmo };
