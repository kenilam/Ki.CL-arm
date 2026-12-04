import { useEffect } from 'react';

import { Fiber, THREE } from 'arm/three';

import {
  DROP_TYPE,
  type Shape,
  type Size,
  sized,
} from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const useDropped = () => {
  const { add, obstacles } = useHomeContext();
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
        add({
          at: point,
          box: sized({ obstacles, shape, size }),
          reveal: true,
        });
      }
    };

    canvas.addEventListener('dragover', over);
    canvas.addEventListener('drop', drop);

    return () => {
      canvas.removeEventListener('dragover', over);
      canvas.removeEventListener('drop', drop);
    };
  }, [add, camera, gl, obstacles]);
};

export { useDropped };
