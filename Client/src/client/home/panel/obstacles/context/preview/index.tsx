import React from 'react';

import classNames from 'classnames';

import { Fiber } from 'arm/three';

import { CLASS_NAME } from 'arm/constants';

import type { Shape, Size } from 'arm/client/home/context';

import { Fit } from './fit';

import './styles.scss';

// A shape at a size, turned to show three faces, zoomed to fill its square. Its width is the part's own `--kicl--arm--preview-size`.
const Preview: React.FunctionComponent<{ shape: Shape; size: Size }> = ({
  shape,
  size,
}) => {
  return (
    <figure
      aria-hidden
      className={classNames(
        `${CLASS_NAME}__preview`,
        'kicl-aspect-ratio-square',
        'kicl-margin-none'
      )}
    >
      <Fiber.Canvas
        camera={{ position: [3, 2.4, 3] }}
        frameloop='demand'
        orthographic
      >
        <ambientLight intensity={0.6} />
        <directionalLight intensity={1.4} position={[2, 4, 3]} />
        <Fit shape={shape} size={size} />
      </Fiber.Canvas>
    </figure>
  );
};

export { Preview };
