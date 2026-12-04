import { type Fiber, THREE } from 'arm/three';

import { PLANE } from 'arm/client/home/stage/scene/floor';

const onFloor = (event: Fiber.ThreeEvent<PointerEvent>) => {
  return event.ray.intersectPlane(PLANE, new THREE.Vector3());
};

export { onFloor };
