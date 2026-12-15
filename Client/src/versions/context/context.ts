import { type ComponentProps, createContext } from 'react';

import type { VERSIONS } from 'arm/versions/constants';

type Value = Pick<ComponentProps<'button'>, 'ref'> & {
  current: (typeof VERSIONS)[number];
};

const Context = createContext<Value | null>(null);

export { Context };
export type { Value };
