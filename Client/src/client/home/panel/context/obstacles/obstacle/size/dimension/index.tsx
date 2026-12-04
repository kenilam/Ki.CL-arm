import React from 'react';

import classNames from 'classnames';

import {
  Badge,
  Input,
  Layout,
  ListItem,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { Icon } from './icon';
import type { Dimension } from './context';
import { useDimension } from './use-dimension';

import './styles.scss';

// The size as a badge, its edge marked on the shape, with the number typed in place. The number and its unit label the field as one value, and the field's hint spells the unit out.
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
        is='div'
        size='large'
        variant='secondary'
      >
        <Icon dimension={dimension} id={id} />
        <Layout autoFlow='column' gap='narrowest'>
          <label className='kicl-font-size-small'>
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
          </label>
        </Layout>
      </Badge>
    </ListItem>
  ) : null;
};

export { Dimension };
