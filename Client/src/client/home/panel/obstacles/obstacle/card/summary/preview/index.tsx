import React from 'react';

import classNames from 'classnames';

import { shapeOf } from 'arm/client/home/shapes';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { usePicture } from 'arm/client/home/panel/obstacles/use-picture';

import { useSize } from './use-size';

const Preview: React.FunctionComponent = () => {
  const { id } = useObstacleContext();

  return (
    <img
      alt=''
      className={classNames(
        'kicl-aspect-ratio-square',
        'kicl-inline-size-full'
      )}
      src={usePicture({ shape: shapeOf({ id }), size: useSize() })}
    />
  );
};

export { Preview };
