import React from 'react';

import { Input, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { useAxis } from './use-axis';

const Axis: React.FunctionComponent<
  Pick<Box, 'id'> & { axis: 'x' | 'y' | 'z' }
> = ({ axis, id }) => {
  const { t } = useTranslation('arm');
  const field = useAxis({ axis, id });

  return field ? (
    <ListItem>
      <Input
        after={t('unit_metre')}
        aria-label={t('obstacle_axis', { axis })}
        before={t('obstacle', { context: axis })}
        max={field.max}
        min={field.min}
        onBlur={field.onBlur}
        onChange={field.onChange}
        step={0.01}
        type='number'
        value={field.value}
      />
    </ListItem>
  ) : null;
};

export { Axis };
