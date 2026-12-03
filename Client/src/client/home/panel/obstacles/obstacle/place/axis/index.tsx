import React from 'react';

import { Input, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

import { useFloorContext } from 'arm/client/home/context';

import { useRoom } from 'arm/client/home/stage/scene/obstacles/context';

// Where the obstacle stands on one axis: its centre across the floor, or for y its underside's height. A value it can't take is refused, and the field shows the hub's again (D69).
const Axis: React.FunctionComponent<
  Pick<Box, 'id'> & { axis: 'x' | 'y' | 'z' }
> = ({ axis, id }) => {
  const { t } = useTranslation('arm');
  const { obstacles, place: put } = useFloorContext();
  const room = useRoom();
  const box = obstacles.find((one) => {
    return one.id === id;
  });

  if (!box) {
    return null;
  }

  const size = box.max[axis] - box.min[axis];
  const value = Number(
    (axis === 'y' ? box.min.y : (box.min[axis] + box.max[axis]) / 2).toFixed(2)
  );

  return (
    <ListItem>
      <Input
        defaultValue={value}
        key={value}
        label={t('obstacle', { context: axis })}
        onChange={(event) => {
          const next = Number(event.target.value);
          const low = axis === 'y' ? next : next - size / 2;
          const moved = {
            ...box,
            min: { ...box.min, [axis]: low },
            max: { ...box.max, [axis]: low + size },
          };

          if (
            event.target.value !== '' &&
            Number.isFinite(next) &&
            place.fits(room(), moved)
          ) {
            put(moved);
          }
        }}
        step={0.01}
        type='number'
      />
    </ListItem>
  );
};

export { Axis };
