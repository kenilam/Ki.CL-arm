import { useEffect } from 'react';

import { Fiber, THREE } from 'arm/three';

import {
  DROP_TYPE,
  type Shape,
  type Size,
  useAdding,
} from 'arm/client/home/context';

const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// A shape dragged from the panel and dropped on the floor goes at the free place nearest where it landed, and is selected, which centres the view on it.
const useDropped = () => {
  const adding = useAdding();
  const { camera, gl } = Fiber.useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const over = (event: DragEvent) => {
      if (event.dataTransfer?.types.includes(DROP_TYPE)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
      }
    };
    const drop = (event: DragEvent) => {
      const carried = event.dataTransfer?.getData(DROP_TYPE);

      if (!carried) {
        return;
      }

      event.preventDefault();

      const { shape, size } = JSON.parse(carried) as {
        shape: Shape;
        size: Size;
      };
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

      if (ray.ray.intersectPlane(FLOOR, point)) {
        adding({ at: point, reveal: true, shape, size });
      }
    };

    canvas.addEventListener('dragover', over);
    canvas.addEventListener('drop', drop);

    return () => {
      canvas.removeEventListener('dragover', over);
      canvas.removeEventListener('drop', drop);
    };
  }, [adding, camera, gl]);
};

export { useDropped };
