import { createContext } from 'react';

import type { useHandlers } from './use-handlers';
import type { useHeld } from './use-held';
import type { useHighlight } from './use-highlight';

const Context = createContext<
  | (ReturnType<typeof useHeld> & {
      handlers: ReturnType<typeof useHandlers>;
      material: ReturnType<typeof useHighlight>;
    })
  | null
>(null);

export { Context };
