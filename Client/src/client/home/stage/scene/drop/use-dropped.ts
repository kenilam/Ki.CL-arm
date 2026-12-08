import { useEffect } from 'react';

import { Fiber } from 'arm/three';

import * as kinds from 'arm/client/home/kinds';
import * as shapes from 'arm/client/home/shapes';

import { WITHIN } from 'arm/client/home/stage/scene/constants';
import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { pointed } from './pointed';
import { useCaught } from './use-caught';

// An obstacle, or an arm, pallet or belt from the stations tab, dropped where the pointer lets go; a pallet or a belt only on a spot within reach of it, outlined as the drag passes (D117).
const useDropped = () => {
  const { add, addKind, obstacles } = useSceneContext();
  const { camera, gl } = Fiber.useThree();
  const { catchAt, release } = useCaught();

  useEffect(() => {
    const canvas = gl.domElement;
    const kindOf = (event: DragEvent) => {
      return kinds.KINDS.find((kind) => {
        return event.dataTransfer?.types.includes(kinds.DROP_TYPES[kind]);
      });
    };
    const shaped = (event: DragEvent) => {
      return !!event.dataTransfer?.types.includes(shapes.DROP_TYPE);
    };
    const over = (event: DragEvent) => {
      const kind = kindOf(event);
      const at = pointed({ camera, canvas, event });
      const found = kind ? catchAt({ at, kind }) : shaped(event);

      if (!found || !event.dataTransfer) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    };
    const drop = (event: DragEvent) => {
      const kind = kindOf(event);
      const at = pointed({ camera, canvas, event });

      release();

      if (!at || (!kind && !shaped(event))) {
        return;
      }

      event.preventDefault();

      if (kind) {
        void addKind({ at, kind, reveal: true, within: WITHIN[kind] });

        return;
      }

      const { shape, size } = JSON.parse(
        event.dataTransfer!.getData(shapes.DROP_TYPE)
      ) as { shape: shapes.Shape; size: shapes.Size };

      add({ at, box: shapes.sized({ obstacles, shape, size }), reveal: true });
    };

    canvas.addEventListener('dragover', over);
    canvas.addEventListener('dragleave', release);
    canvas.addEventListener('drop', drop);

    return () => {
      canvas.removeEventListener('dragover', over);
      canvas.removeEventListener('dragleave', release);
      canvas.removeEventListener('drop', drop);
    };
  }, [add, addKind, camera, catchAt, gl, obstacles, release]);
};

export { useDropped };
