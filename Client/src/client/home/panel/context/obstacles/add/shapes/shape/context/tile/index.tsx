import React from 'react';

import { Button } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import { Preview } from 'arm/client/home/panel/context/obstacles/context';

import { useShapeContext } from 'arm/client/home/panel/context/obstacles/add/shapes/shape/context';

type Props = Pick<
  React.ComponentProps<typeof Button>,
  'draggable' | 'onClick' | 'onDragStart' | 'onKeyDown'
>;

// The tile itself: the shape's preview in a button named by the label under it, disabled when the shape fits nowhere. Each version adds how it's used.
const Tile: React.FunctionComponent<Props> = (props) => {
  const { fits, label, name, size } = useShapeContext();

  return (
    <Button
      {...props}
      aria-labelledby={label}
      className={`${CLASS_NAME}__shape`}
      disabled={!fits}
      unstyled
    >
      <Preview shape={name} size={size} />
    </Button>
  );
};

export { Tile };
