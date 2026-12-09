import { useStageContext } from 'arm/client/home/stage/context';

import { useCaughtContext } from './caught-context';
import { useFlashContext } from './flash-context';
import { useMovedContext } from './moved-context';
import { useMovingContext } from './moving-context';

// The floor's own state over the stage's: what's being moved, where it would land, what was refused (D117, D121), and what the last move took (D167).
const useValue = () => {
  return {
    ...useStageContext(),
    ...useCaughtContext(),
    ...useFlashContext(),
    ...useMovedContext(),
    ...useMovingContext(),
  };
};

export { useValue };
