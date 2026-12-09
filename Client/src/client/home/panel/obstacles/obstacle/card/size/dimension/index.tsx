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

import { CLASS_NAME } from 'arm/constants';

import { Icon } from './icon';
import type { Dimension } from './limits';
import { useDimension } from './use-dimension';

const Dimension: React.FunctionComponent<{ dimension: Dimension }> = ({
  dimension,
}) => {
  const { t } = useTranslation('arm');
  const field = useDimension({ dimension });
  const name = t('obstacle_dimension', {
    dimension: t('obstacle', { context: dimension }),
  });

  return field ? (
    <ListItem onAnimationEnd={field.blocked.onAnimationEnd}>
      <Badge
        className={classNames('kicl-font-family-mono', {
          [`${CLASS_NAME}__blocked-field`]: field.blocked.flashing,
        })}
        is='div'
        size='large'
        variant='secondary'
      >
        <Icon dimension={dimension} />
        <Layout autoFlow='column' gap='narrowest'>
          <label className='kicl-font-size-small'>
            <Popover inline open={field.hint.open}>
              <PopoverTrigger asChild ref={field.hint.ref}>
                <Input
                  aria-label={name}
                  step='any'
                  type='number'
                  unstyled
                  {...field.input}
                />
              </PopoverTrigger>
              <PopoverHint aria-hidden>
                {t('adjust', { context: dimension })}
              </PopoverHint>
            </Popover>
            {t('unit_metre')}
          </label>
        </Layout>
      </Badge>
    </ListItem>
  ) : null;
};

export { Dimension };
