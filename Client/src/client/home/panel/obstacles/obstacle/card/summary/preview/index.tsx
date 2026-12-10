import React from 'react';

import classNames from 'classnames';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';
import { usePicture } from 'arm/client/home/panel/obstacles/use-picture';

import { useSize } from './use-size';

const Preview: React.FunctionComponent = () => {
  const { shape } = useObstacleContext();

  return (
    <img
      alt=''
      className={classNames(
        'kicl-aspect-ratio-square',
        'kicl-inline-size-full'
      )}
      src={usePicture({ shape, size: useSize() })}
    />
  );
};

export { Preview };
