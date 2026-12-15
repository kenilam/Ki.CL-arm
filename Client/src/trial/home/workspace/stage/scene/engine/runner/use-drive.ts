import { Fiber } from 'arm/three';

import { useEngineContext } from 'arm/trial/home/workspace/stage/scene/engine/context';

import { bearing, forward } from 'arm/trial/home/workspace/context';

import { useFeel } from './use-feel';
import { useFlush } from './use-flush';
import { useSense } from './use-sense';

const useDrive = () => {
  const { conductor, joints, moving, setCommand } = useEngineContext();
  const feel = useFeel();
  const flush = useFlush();
  const sense = useSense();

  Fiber.useFrame((_, delta) => {
    sense(feel());

    setCommand(
      conductor.frame({
        pad: forward(joints.current),
        facing: bearing(joints.current),
        delta,
        now: performance.now(),
        moved: moving.current?.at ?? -Infinity,
      })
    );

    flush();
  });
};

export { useDrive };
