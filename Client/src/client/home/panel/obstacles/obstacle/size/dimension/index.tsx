import React, { useRef } from 'react';

import classNames from 'classnames';

import {
  Badge,
  Input,
  ListItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import type { Box } from 'arm/protocol';

import { CLASS_NAME } from 'arm/constants';

import { Icon } from './icon';
import type { Dimension } from './limits';
import { useDimension } from './use-dimension';

// The size as a badge, its edge marked on the shape; the badge opens the field that changes it.
const Dimension: React.FunctionComponent<
  Pick<Box, 'id'> & { dimension: Dimension }
> = ({ dimension, id }) => {
  const { t } = useTranslation('arm');
  const field = useDimension({ dimension, id });
  const inputRef = useRef<HTMLInputElement>(null);
  const blocked = classNames({
    [`${CLASS_NAME}__blocked-field`]: field?.blocked.flashing,
  });
  const name = t('obstacle', { context: dimension });

  return field ? (
    <ListItem onAnimationEnd={field.blocked.onAnimationEnd}>
      <Popover>
        <PopoverTrigger asChild>
          <Badge
            aria-label={t('obstacle_size', {
              dimension: name,
              value: field.size,
            })}
            className={classNames('kicl-font-family-mono', blocked)}
            is='button'
            size='large'
            type='button'
            variant='secondary'
          >
            <Icon dimension={dimension} id={id} />
            {`${field.size}${t('unit_metre')}`}
          </Badge>
        </PopoverTrigger>
        <PopoverContent
          onToggle={(event) => {
            if (event.newState === 'open') {
              inputRef.current?.focus();
            }
          }}
        >
          <Input
            after={t('unit_metre')}
            aria-label={t('obstacle_dimension', { dimension: name })}
            before={t('obstacle', { context: `${dimension}_short` })}
            className={blocked}
            ref={inputRef}
            step='any'
            type='number'
            {...field.input}
          />
        </PopoverContent>
      </Popover>
    </ListItem>
  ) : null;
};

export { Dimension };
