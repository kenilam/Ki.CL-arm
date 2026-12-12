import { useId, useMemo } from 'react';

import { SHAPES } from 'arm/client/home/shapes';
import type { Shape } from 'arm/protocol';

import { useAddContext } from 'arm/client/home/panel/obstacles/add/context';

const useShape = ({ name }: { name: Shape }) => {
  const { fits } = useAddContext();
  const label = useId();
  const size = useMemo(() => {
    return [...SHAPES[name]] as [number, number, number];
  }, [name]);

  return { fits: fits[name], label, name, size };
};

export { useShape };
