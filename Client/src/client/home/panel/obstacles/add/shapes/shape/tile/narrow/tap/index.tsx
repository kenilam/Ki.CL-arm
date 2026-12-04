import React from 'react';

import classNames from 'classnames';

import { Button } from 'design/components';

import { Preview } from 'arm/client/home/panel/obstacles/context';
import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';
import { useNarrowContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/tile/narrow/context';

const Tap: React.FunctionComponent = () => {
  const { fits, label, name, size } = useShapeContext();
  const { ask } = useNarrowContext();

  return (
    <Button
      aria-labelledby={label}
      className={classNames('kicl-inline-size-full', 'kicl-padding-narrowest')}
      disabled={!fits}
      onClick={ask}
      unstyled
    >
      <Preview shape={name} size={size} />
    </Button>
  );
};

export { Tap };
