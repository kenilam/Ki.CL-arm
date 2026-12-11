import React from 'react';

import classNames from 'classnames';

import { Button } from 'design/components';

import { Preview } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/tile/preview';
import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/context';
import { useNarrowContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/tile/narrow/context';

const Tap: React.FunctionComponent = () => {
  const { fits, label } = useShapeContext();
  const { ask } = useNarrowContext();

  return (
    <Button
      aria-labelledby={label}
      className={classNames('kicl-inline-size-full', 'kicl-padding-narrowest')}
      disabled={!fits}
      onClick={ask}
      unstyled
    >
      <Preview />
    </Button>
  );
};

export { Tap };
