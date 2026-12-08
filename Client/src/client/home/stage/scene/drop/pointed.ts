import { THREE } from 'arm/three';

import { PLANE } from 'arm/client/home/stage/scene/floor';

// Where on the floor the pointer is, or null off it.
const pointed = ({
  camera,
  canvas,
  event,
}: {
  camera: THREE.Camera;
  canvas: HTMLCanvasElement;
  event: DragEvent;
}) => {
  const frame = canvas.getBoundingClientRect();
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector3();

  ray.setFromCamera(
    new THREE.Vector2(
      ((event.clientX - frame.left) / frame.width) * 2 - 1,
      -((event.clientY - frame.top) / frame.height) * 2 + 1
    ),
    camera
  );

  return ray.ray.intersectPlane(PLANE, point);
};

export { pointed };
