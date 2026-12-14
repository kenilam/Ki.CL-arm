import { useStageContext } from 'arm/client/home/stage/context';

import { useCaught } from './use-caught';
import { useFlash } from './use-flash';
import { useMoved } from './use-moved';
import { useMoving } from './use-moving';
import { useWalked } from './use-walked';

// The floor's own state over the stage's: what's being moved, where it would land, what was refused (D117, D121), what the last move took (D167), and how far the selected walker has walked for the view to follow (D188).
const useValue = () => {
  return {
    ...useStageContext(),
    ...useCaught(),
    ...useFlash(),
    ...useMoved(),
    ...useMoving(),
    ...useWalked(),
  };
};

export { useValue };
