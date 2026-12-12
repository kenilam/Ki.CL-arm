import { useStageContext } from 'arm/client/home/stage/context';

import { useCaughtContext } from './caught-context';
import { useFlashContext } from './flash-context';
import { useMovedContext } from './moved-context';
import { useMovingContext } from './moving-context';
import { useWalkedContext } from './walked-context';

// The floor's own state over the stage's: what's being moved, where it would land, what was refused (D117, D121), what the last move took (D167), and how far the selected walker has walked for the view to follow (D188).
const useValue = () => {
  return {
    ...useStageContext(),
    ...useCaughtContext(),
    ...useFlashContext(),
    ...useMovedContext(),
    ...useMovingContext(),
    ...useWalkedContext(),
  };
};

export { useValue };
