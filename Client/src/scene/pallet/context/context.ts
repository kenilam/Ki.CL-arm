import { createContext } from 'react';

import type { Vector } from 'arm/grid/layout';

type Value = { position: Vector };

const Context = createContext<Value | null>(null);

export { Context, type Value };
