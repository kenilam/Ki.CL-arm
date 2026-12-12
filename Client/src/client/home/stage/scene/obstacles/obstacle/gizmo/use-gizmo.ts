import { type ComponentProps, useMemo, useRef } from 'react';

import { type Drei, THREE } from 'arm/three';

import { centre } from 'arm/client/home/stage/scene/centre';
import { useHomeContext } from 'arm/client/home/context';

import { useObstacleContext } from 'arm/client/home/stage/scene/obstacles/obstacle/context';

type Pivot = ComponentProps<typeof Drei.PivotControls>;

const useGizmo = () => {
  const { selected } = useHomeContext();
  const { box, grab, move, release } = useObstacleContext();
  const fromRef = useRef<THREE.Vector3 | null>(null);
  const matrix = useMemo(() => {
    return box ? new THREE.Matrix4().setPosition(centre(box)) : null;
  }, [box]);

  return {
    // A walker only moves across the floor, and is dragged from where it stands (D188).
    shown: !!box && !!matrix && selected === box.id && box.shape !== 'walker',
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
