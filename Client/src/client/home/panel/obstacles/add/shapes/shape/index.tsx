import React, { useDeferredValue, useId, useMemo, useState } from 'react';

import { Button, ListItem, Text } from 'design/components';
import { useResponsive, useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import * as place from 'arm/hub/room';

import {
  DROP_TYPE,
  SHAPES,
  type Shape as Name,
  sized,
  useRoom,
} from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/context';

import { Confirm } from './confirm';

// One shape to add, at its preset size. Dragged onto the floor on a wide screen; on a small one, where the panel fills the screen, a tap asks first. Disabled when it fits nowhere on the floor.
const Shape: React.FunctionComponent<{ name: Name }> = ({ name }) => {
  const { t } = useTranslation('arm');
  const { isNarrow } = useResponsive();
  // Whether the shape fits anywhere is checked off the urgent path: while an obstacle is dragged the floor changes many times a second, and the check can wait for it to settle.
  const room = useDeferredValue(useRoom());
  const [asking, setAsking] = useState(false);
  const label = useId();
  const size = useMemo(() => {
    return [...SHAPES[name]] as [number, number, number];
  }, [name]);
  const fits = useMemo(() => {
    const floor = room();

    return (
      place.nearest(
        floor,
        sized({ obstacles: floor.obstacles, shape: name, size }),
        { x: 0, z: 0 }
      ) !== null
    );
  }, [name, room, size]);

  return (
    <ListItem>
      <Button
        aria-labelledby={label}
        className={`${CLASS_NAME}__shape`}
        disabled={!fits}
        draggable={!isNarrow && fits}
        onClick={() => {
          if (isNarrow) {
            setAsking(true);
          }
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
      <Text className='kicl-text-align-center' id={label}>
        {t('shape', { context: name })}
      </Text>
      <Confirm
        name={name}
        onClose={() => {
          setAsking(false);
        }}
        open={asking}
        size={size}
      />
    </ListItem>
  );
};

export { Shape };
