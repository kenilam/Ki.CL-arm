import React from 'react';

import classNames from 'classnames';

import { Badge, ListItem, Popover, PopoverTrigger } from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { Field } from './field';
import { Icon } from './icon';
import type { Dimension } from './limits';
import { useDimension } from './use-dimension';

// The size as a badge, its edge marked on the shape; the badge opens the field that changes it.
const Dimension: React.FunctionComponent<
  Pick<Box, 'id'> & { dimension: Dimension }
> = ({ dimension, id }) => {
  const { t } = useTranslation('arm');
  const field = useDimension({ dimension, id });

  return field ? (
    <ListItem onAnimationEnd={field.blocked.onAnimationEnd}>
      <Popover>
        <PopoverTrigger asChild>
          <Badge
            aria-label={t('obstacle_size', {
              dimension: t('obstacle', { context: dimension }),
              value: field.size,
            })}
            className={classNames('kicl-font-family-mono', {
              [`${CLASS_NAME}__blocked-field`]: field.blocked.flashing,
            })}
            is='button'
            size='large'
            type='button'
            variant='secondary'
          >
            <Icon dimension={dimension} id={id} />
            {`${field.size}${t('unit_metre')}`}
          </Badge>
        </PopoverTrigger>
        <Field dimension={dimension} field={field} />
      </Popover>
    </ListItem>
  ) : null;
};

export { Dimension };
