import React from 'react';

import classNames from 'classnames';

import { Button } from 'design/components';

import { DROP_TYPE, sized } from 'arm/client/home/shapes';
import { useHomeContext } from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/preview';
import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';

const Default: React.FunctionComponent = () => {
  const { fits, label, name, size } = useShapeContext();
  const { add, centreRef, obstacles } = useHomeContext();

  return (
    <Button
      aria-labelledby={label}
      className={classNames('kicl-inline-size-full', 'kicl-padding-narrowest')}
      disabled={!fits}
      draggable={fits}
      onClick={(event) => {
        event.preventDefault();
        add({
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
      <Preview shape={name} size={size} />
    </Button>
  );
};

export { Default };
