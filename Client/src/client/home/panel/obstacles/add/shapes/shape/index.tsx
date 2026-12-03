import React, { useId, useMemo, useState } from 'react';

import { Button, ListItem, Text } from 'design/components';
import { useResponsive, useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import * as place from 'arm/hub/room';

import {
  DROP_TYPE,
  SHAPES,
  type Shape as Name,
  sized,
  useFloorContext,
  useRoom,
} from 'arm/client/home/context';

import { Preview } from 'arm/client/home/panel/obstacles/context';

import { Confirm } from './confirm';

// One shape to add, at its preset size. Dragged onto the floor on a wide screen; on a small one, where the panel fills the screen, a tap asks first. Disabled when it fits nowhere on the floor.
const Shape: React.FunctionComponent<{ name: Name }> = ({ name }) => {
  const { t } = useTranslation('arm');
  const { isNarrow } = useResponsive();
  const { obstacles } = useFloorContext();
  const room = useRoom();
  const [asking, setAsking] = useState(false);
  const label = useId();
  const size = useMemo(() => {
    return [...SHAPES[name]] as [number, number, number];
  }, [name]);
  const fits = useMemo(() => {
    return (
      place.nearest(room(), sized({ obstacles, shape: name, size }), {
        x: 0,
        z: 0,
      }) !== null
    );
  }, [name, obstacles, room, size]);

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
