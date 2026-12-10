import { useMemo } from 'react';

import type { Size } from 'arm/client/home/shapes';
import type { Shape } from 'arm/protocol';

import { picture } from './picture';

const usePicture = ({ shape, size }: { shape: Shape; size: Size }) => {
  const [w, h, d] = size;

  return useMemo(() => {
    return picture({ shape, size: [w, h, d] });
  }, [shape, w, h, d]);
};

export { usePicture };
