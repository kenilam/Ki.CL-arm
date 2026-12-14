import React from 'react';

import classNames from 'classnames';

import {
  Button,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { DROP_TYPE, sized } from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/tile/preview';
import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/group/tiles/shape/context';

// Dropped on the floor where it lands, or clicked into the place nearest the middle of the view, which its hint says while the shape has room.
const Default: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { fits, label, name, size } = useShapeContext();
  const { addObstacle, centreRef, obstacles } = useHomeContext();
  const button = (
    <Button
      aria-labelledby={label}
      className={classNames('kicl-inline-size-full', 'kicl-padding-narrowest')}
      disabled={!fits}
      draggable={fits}
      onClick={(event) => {
        event.preventDefault();
        addObstacle({
          at: centreRef.current,
          box: sized({ obstacles, shape: name, size }),
          reveal: false,
        });
      }}
      onDragStart={(event) => {
        event.dataTransfer.setData(
          DROP_TYPE,
          JSON.stringify({ shape: name, size })
        );
        event.dataTransfer.effectAllowed = 'copy';
      }}
      unstyled
    >
      <Preview />
    </Button>
  );

  return fits ? (
    <Popover inline>
      <PopoverTrigger asChild>{button}</PopoverTrigger>
      <PopoverHint aria-hidden>
        {t('obstacle_drag', { context: name })}
      </PopoverHint>
    </Popover>
  ) : (
    button
  );
};

export { Default };
