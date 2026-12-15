import { useStageContext } from 'arm/trial/home/workspace/stage/context';

import { useConductor } from './use-conductor';
import { useHint } from './use-hint';

const useValue = () => {
  const parent = useStageContext();
  const conductor = useConductor(parent);
  const hint = useHint(parent);

  return { ...parent, ...conductor, ...hint };
};

export { useValue };
