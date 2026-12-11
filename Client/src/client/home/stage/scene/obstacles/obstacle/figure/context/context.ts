import { createContext } from 'react';

import type { useFigure } from './use-figure';

const Context = createContext<ReturnType<typeof useFigure> | null>(null);

export { Context };
