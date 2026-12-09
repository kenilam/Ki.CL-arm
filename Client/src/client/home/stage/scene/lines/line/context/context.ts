import { createContext } from 'react';

import type { Line } from 'arm/grid/layout';

const Context = createContext<{ line: Line } | null>(null);

export { Context };
