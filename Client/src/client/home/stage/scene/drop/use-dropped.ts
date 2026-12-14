import { useEffect } from 'react';

import type { Shape } from 'arm/protocol';
import { Fiber } from 'arm/three';

import * as shapes from 'arm/client/home/shapes';

import { WITHIN } from 'arm/client/home/stage/scene/constants';
import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { carried } from './carried';
import { pointed } from './pointed';
import { useCatch } from './use-catch';

// An obstacle, or an arm, pallet or belt from the stations tab, dropped where the pointer lets go; a pallet or a belt only on a spot within reach of it, outlined as the drag passes (D117). The floor holds until the hub has answered a stations drop, past the end of the drag that brought it (D163).
const useDropped = () => {
  const { addObstacle, addStationPart, hold, obstacles } = useSceneContext();
  const { camera, gl } = Fiber.useThree();
  const { catchAt, release } = useCatch();

  useEffect(() => {
    const canvas = gl.domElement;
    const over = (event: DragEvent) => {
      const { kind, shaped } = carried(event);
      const at = pointed({ camera, canvas, event });
      const found = kind ? catchAt({ at, kind }) : shaped;

      if (!found || !event.dataTransfer) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    };
    const drop = (event: DragEvent) => {
      const { kind, shaped } = carried(event);
      const at = pointed({ camera, canvas, event });

      release();

      if (!at || (!kind && !shaped)) {
        return;
      }

      event.preventDefault();

      if (kind) {
        const release = hold();

        void addStationPart({
          at,
          kind,
          reveal: true,
          within: WITHIN[kind],
        }).finally(release);

        return;
      }

      const { shape, size } = JSON.parse(
        event.dataTransfer!.getData(shapes.DROP_TYPE)
      ) as { shape: Shape; size: shapes.Size };

      addObstacle({
        at,
        box: shapes.sized({ obstacles, shape, size }),
        reveal: true,
      });
    };

    canvas.addEventListener('dragover', over);
    canvas.addEventListener('dragleave', release);
    canvas.addEventListener('drop', drop);

    return () => {
      canvas.removeEventListener('dragover', over);
      canvas.removeEventListener('dragleave', release);
      canvas.removeEventListener('drop', drop);
    };
  }, [
    addObstacle,
    addStationPart,
    camera,
    catchAt,
    gl,
    hold,
    obstacles,
    release,
  ]);
};

export { useDropped };
