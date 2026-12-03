import React from 'react';

import { Input, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { useDimension } from './use-dimension';

const STEP = 0.1;

const Dimension: React.FunctionComponent<
  Pick<Box, 'id'> & { dimension: 'width' | 'height' | 'depth' }
> = ({ dimension, id }) => {
  const { t } = useTranslation('arm');
  const field = useDimension({ dimension, id });

  return field ? (
    <ListItem>
      <Input
        after={t('unit_metre')}
        aria-label={t('obstacle_dimension', {
          dimension: t('obstacle', { context: dimension }),
        })}
        before={t('obstacle', { context: `${dimension}_short` })}
        max={field.max}
        min={field.min}
        onBlur={field.onBlur}
        onChange={field.onChange}
        onKeyDown={field.onKeyDown}
        step={STEP}
        type='number'
        value={field.value}
      />
    </ListItem>
  ) : null;
};

export { Dimension };
