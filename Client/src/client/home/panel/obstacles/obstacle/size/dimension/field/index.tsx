import React, { useRef } from 'react';

import classNames from 'classnames';

import { Input, PopoverContent } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import type { Dimension } from 'arm/client/home/panel/obstacles/obstacle/size/dimension/limits';
import type { useDimension } from 'arm/client/home/panel/obstacles/obstacle/size/dimension/use-dimension';

import './styles.scss';

type Props = {
  dimension: Dimension;
  field: NonNullable<ReturnType<typeof useDimension>>;
};

// The field that changes the size. It mounts before the popover shows, so it takes focus once the popover is open.
const Field: React.FunctionComponent<Props> = ({ dimension, field }) => {
  const { t } = useTranslation('arm');
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <PopoverContent
      onToggle={(event) => {
        if (event.newState === 'open') {
          inputRef.current?.focus();
        }
      }}
    >
      <Input
        after={t('unit_metre')}
        aria-label={t('obstacle_dimension', {
          dimension: t('obstacle', { context: dimension }),
        })}
        before={t('obstacle', { context: `${dimension}_short` })}
        className={classNames(
          `${CLASS_NAME}__size-field`,
          'kicl-inline-size-fit',
          {
            [`${CLASS_NAME}__blocked-field`]: field.blocked.flashing,
          }
        )}
        ref={inputRef}
        step='any'
        type='number'
        {...field.input}
      />
    </PopoverContent>
  );
};

export { Field };
