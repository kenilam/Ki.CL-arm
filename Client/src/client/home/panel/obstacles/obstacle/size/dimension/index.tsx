import React from 'react';

import classNames from 'classnames';

import {
  Badge,
  Input,
  ListItem,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { Icon } from './icon';
import type { Dimension } from './limits';
import { useDimension } from './use-dimension';

import './styles.scss';

// The size as a badge, its edge marked on the shape, with the number typed in place. The badge labels the field, and the field's hint spells the unit out.
const Dimension: React.FunctionComponent<
  Pick<Box, 'id'> & { dimension: Dimension }
> = ({ dimension, id }) => {
  const { t } = useTranslation('arm');
  const field = useDimension({ dimension, id });
  const name = t('obstacle_dimension', {
    dimension: t('obstacle', { context: dimension }),
  });

  return field ? (
    <ListItem onAnimationEnd={field.blocked.onAnimationEnd}>
      <Badge
        className={classNames(`${CLASS_NAME}__size`, 'kicl-font-family-mono', {
          [`${CLASS_NAME}__blocked-field`]: field.blocked.flashing,
        })}
        is='label'
        size='large'
        variant='secondary'
      >
        <Icon dimension={dimension} id={id} />
        <Popover inline>
          <PopoverTrigger asChild>
            <Input
              aria-label={name}
              step='any'
              type='number'
              {...field.input}
            />
          </PopoverTrigger>
          <PopoverHint aria-hidden>{name}</PopoverHint>
        </Popover>
        {t('unit_metre')}
      </Badge>
    </ListItem>
  ) : null;
};

export { Dimension };
