import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import {
  Badge,
  Input,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { useBeltContext } from 'arm/client/home/panel/stations/belt/context';

import { useLength } from './use-length';

const Length: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name } = useBeltContext();
  const field = useLength();

  return (
    <Popover inline open={field.hint.open}>
      <PopoverTrigger asChild ref={field.hint.ref}>
        <Badge
          className={classNames('kicl-font-family-mono', {
            [`${CLASS_NAME}__blocked-field`]: field.blocked.flashing,
          })}
          is='div'
          onAnimationEnd={field.blocked.onAnimationEnd}
          size='large'
          variant='secondary'
        >
          <Tb.TbRulerMeasure aria-hidden />
          <label>
            <Input
              aria-label={t('belt_length', { name })}
              step={1}
              type='number'
              unstyled
              {...field.input}
            />
            <span aria-hidden> {t('unit_cell')}</span>
          </label>
        </Badge>
      </PopoverTrigger>
      <PopoverHint aria-hidden>
        {t('adjust', { context: 'length' })}
      </PopoverHint>
    </Popover>
  );
};

export { Length };
