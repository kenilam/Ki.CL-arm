import { type Fiber, THREE } from 'arm/three';

const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

/** Where the pointer's ray meets the floor, if it does. */
const onFloor = (event: Fiber.ThreeEvent<PointerEvent>) => {
  return event.ray.intersectPlane(FLOOR, new THREE.Vector3());
};

export { onFloor };
