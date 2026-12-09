import { createContext } from 'react';

import type { Line } from 'arm/grid/layout';

type Value = { line: Line };

const Context = createContext<Value | null>(null);

export { Context, type Value };
