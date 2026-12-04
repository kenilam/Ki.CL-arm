import React from 'react';

import { Button } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { DROP_TYPE, sized, useHomeContext } from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/context';
import { useShapeContext } from 'arm/client/home/panel/obstacles/add/shapes/shape/context';

const Default: React.FunctionComponent = () => {
  const { fits, label, name, size } = useShapeContext();
  const { add, centreRef, obstacles } = useHomeContext();

  return (
    <Button
      aria-labelledby={label}
      className={`${CLASS_NAME}__shape`}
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
