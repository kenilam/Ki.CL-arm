import { useStageContext } from 'arm/client/home/stage/context';

import { useCaughtContext } from './caught-context';
import { useFlashContext } from './flash-context';
import { useMovingContext } from './moving-context';

// The floor's own state over the stage's: what's being moved, where it would land, and what was refused (D117, D121).
const useValue = () => {
  return {
    ...useStageContext(),
    ...useCaughtContext(),
    ...useFlashContext(),
    ...useMovingContext(),
  };
};

export { useValue };
