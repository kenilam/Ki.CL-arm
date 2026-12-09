import { createContext } from 'react';

import type { Fiber } from 'arm/three';

import type { useBody } from './use-body';

type Props = Pick<Fiber.ThreeElements['mesh'], 'renderOrder'> & {
  depthWrite: boolean;
  transparent: boolean;
};

const Context = createContext<(ReturnType<typeof useBody> & Props) | null>(
  null
);

export { Context, type Props };
