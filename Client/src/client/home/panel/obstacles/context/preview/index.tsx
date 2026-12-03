import React, { useMemo } from 'react';

import classNames from 'classnames';

import { CLASS_NAME } from 'arm/constants';

import type { Shape, Size } from 'arm/client/home/context';

import { picture } from './picture';

import './styles.scss';

// A shape at a size, turned to show three faces, filling its square. Its width is the part's own `--kicl--arm--preview-size`.
const Preview: React.FunctionComponent<{ shape: Shape; size: Size }> = ({
  shape,
  size,
}) => {
  const [w, h, d] = size;
  const src = useMemo(() => {
    return picture(shape, [w, h, d]);
  }, [shape, w, h, d]);

  return (
    <img
      alt=''
      className={classNames(
        `${CLASS_NAME}__preview`,
        'kicl-aspect-ratio-square'
      )}
      src={src}
    />
  );
};

export { Preview };
