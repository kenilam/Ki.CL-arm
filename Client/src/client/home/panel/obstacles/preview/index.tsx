import React, { useMemo } from 'react';

import classNames from 'classnames';

import type { Shape, Size } from 'arm/client/home/shapes';

import { picture } from './picture';

const Preview: React.FunctionComponent<{ shape: Shape; size: Size }> = ({
  shape,
  size,
}) => {
  const [w, h, d] = size;
  const src = useMemo(() => {
    return picture({ shape, size: [w, h, d] });
  }, [shape, w, h, d]);

  return (
    <img
      alt=''
      className={classNames(
        'kicl-inline-size-full',
        'kicl-aspect-ratio-square'
      )}
      src={src}
    />
  );
};

export { Preview };
