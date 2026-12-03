import React from 'react';

import { Input, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import * as place from 'arm/hub/room';

import { useAddContext } from 'arm/client/home/panel/obstacles/add/context';

const DIMENSIONS = ['width', 'height', 'depth'] as const;

// One dimension of the shape about to be added, in metres, within an obstacle's limits.
const Size: React.FunctionComponent<{
  dimension: (typeof DIMENSIONS)[number];
}> = ({ dimension }) => {
  const { t } = useTranslation('arm');
  const { resize, size } = useAddContext();
  const axis = DIMENSIONS.indexOf(dimension);

  return (
    <ListItem>
      <Input
        after={t('unit_metre')}
        aria-label={t('obstacle_dimension', {
          dimension: t('obstacle', { context: dimension }),
        })}
        before={t('obstacle', { context: `${dimension}_short` })}
        max={dimension === 'height' ? place.CEILING : place.SPAN}
        min={0.05}
        onChange={(event) => {
          const value = Number(event.target.value);

          if (value > 0) {
            resize(axis, value);
          }
        }}
        step='any'
        type='number'
        value={size[axis]}
      />
    </ListItem>
  );
};

export { Size };
