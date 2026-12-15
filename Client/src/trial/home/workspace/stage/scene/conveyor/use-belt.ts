import { useBeforePhysicsStep } from '@react-three/rapier';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { CONVEYOR } from 'arm/trial/home/workspace/context';

const useBelt = () => {
  const { bodies, remove } = useStageContext();

  useBeforePhysicsStep(() => {
    bodies.current.forEach(({ body }, id) => {
      if (body.translation().z > CONVEYOR.end) {
        // Dropped from the map now, so later steps skip it until it unmounts.
        bodies.current.delete(id);
        remove(id);
      }
    });
  });
};

export { useBelt };
