import { createContext } from 'react';

import type { Outbound } from 'arm/hub';

type Value = Pick<Extract<Outbound, { type: 'layouts' }>, 'bounds'>;

const Context = createContext<Value | null>(null);

export { Context, type Value };
