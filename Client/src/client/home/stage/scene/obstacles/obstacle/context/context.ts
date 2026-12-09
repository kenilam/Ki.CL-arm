import { createContext } from 'react';

import type { useHeld } from './use-held';

const Context = createContext<ReturnType<typeof useHeld> | null>(null);

export { Context };
