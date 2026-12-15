// Three
import { Fiber } from 'arm/three';

// Context
import { useStageContext } from 'arm/trial/home/workspace/stage/context';

// Sense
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
