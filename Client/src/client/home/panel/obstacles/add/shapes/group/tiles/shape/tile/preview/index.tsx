import React from 'react';

import classNames from 'classnames';

import { usePicture } from 'arm/client/home/panel/obstacles/use-picture';
import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/context';

const Preview: React.FunctionComponent = () => {
  const { name, size } = useShapeContext();

  return (
    <img
      alt=''
      className={classNames(
        'kicl-aspect-ratio-square',
        'kicl-inline-size-full'
      )}
      src={usePicture({ shape: name, size })}
    />
  );
};

export { Preview };
