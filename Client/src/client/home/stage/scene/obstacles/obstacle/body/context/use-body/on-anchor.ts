import type { Fiber, THREE } from 'arm/three';

/** Whether the pointer is also over one of the anchors, which sits inside the body and would lose every press to it. */
const onAnchor = ({
  intersections,
}: Fiber.ThreeEvent<PointerEvent | MouseEvent>) => {
  return intersections.some(({ object }) => {
    let found: THREE.Object3D | null = object;

    while (found) {
      if (found.userData.anchor) {
        return true;
      }

      found = found.parent;
    }

    return false;
  });
};

export { onAnchor };
