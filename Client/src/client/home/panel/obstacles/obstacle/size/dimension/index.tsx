import React from 'react';

import classNames from 'classnames';

import { Badge, Input, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { Icon } from './icon';
import type { Dimension } from './limits';
import { useDimension } from './use-dimension';

import './styles.scss';

// The size as a badge, its edge marked on the shape, with the number typed in place.
const Dimension: React.FunctionComponent<
  Pick<Box, 'id'> & { dimension: Dimension }
> = ({ dimension, id }) => {
  const { t } = useTranslation('arm');
  const field = useDimension({ dimension, id });

  return field ? (
    <ListItem onAnimationEnd={field.blocked.onAnimationEnd}>
      <Badge
        className={classNames(`${CLASS_NAME}__size`, 'kicl-font-family-mono', {
          [`${CLASS_NAME}__blocked-field`]: field.blocked.flashing,
        })}
        size='large'
        variant='secondary'
      >
        <Icon dimension={dimension} id={id} />
        <Input
          aria-label={t('obstacle_dimension', {
            dimension: t('obstacle', { context: dimension }),
          })}
          step='any'
          type='number'
          {...field.input}
        />
        {t('unit_metre')}
      </Badge>
    </ListItem>
  ) : null;
};

export { Dimension };
