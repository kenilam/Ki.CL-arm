import { Fiber } from 'arm/three';

import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { sense } from './sense';

const useSensors = () => {
  const { joints, learn, obstacles, setSeeing } = useStageContext();

  Fiber.useFrame(() => {
    const seen = sense(joints.current, obstacles.current);

    setSeeing(new Set(seen.keys()));
    learn([...seen.values()].flat());
  });
};

export { useSensors };
